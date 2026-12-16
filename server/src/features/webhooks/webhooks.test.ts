import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { Webhook } from 'standardwebhooks';
import { FakeRepo } from '../../fakes/fake-repo.js';
import { diaMexico } from '../../contract/money.js';
import { procesarPeyWebhook } from './handler.js';

// Secreto de PRUEBA (no es PEY_WEBHOOK_SECRET). Nunca se lee .env.
const SECRET = 'whsec_' + Buffer.from('pagamx-test-secret-0123456789').toString('base64');
const firmador = new Webhook(SECRET);

// Fixture derivado de la documentación de Pey (NO es un payload real; ver server/test/fixtures/pey/README.md).
const fixture = JSON.parse(
  readFileSync(new URL('../../../test/fixtures/pey/codi-qr-payment-received.webhook.json', import.meta.url), 'utf8'),
) as Record<string, unknown>;

const QR_ID = '35a13c183a'; // codiQrId del fixture
const MONTO = 15000; // centavos = 150 MXN del fixture

async function setup(opts: { expiration_s?: number; creado_hace_s?: number } = {}) {
  const repo = new FakeRepo();
  const comercio = await repo.insertComercio({
    nombre_negocio: 'Frutas Don José', nombre_contacto: 'José', telefono: '5512345678',
    pin_hash: 'hash-de-prueba', giro: null, modo_asistido: false, pey_bank_account_id: null,
  });
  const cobro = await repo.insertCobro({
    comercio_id: comercio.id, monto_centavos: MONTO, concepto: 'Frutas y verduras', num_ref: '1234567',
    pey_qr_id: QR_ID, qr_string: 'qr-de-prueba', expiration_s: opts.expiration_s ?? 600,
    expira_en: new Date(Date.now() + 600_000),
  });
  return { repo, comercio, cobro, ahora: () => new Date() };
}

function pedido(
  payload: Record<string, unknown>,
  opts: { msgId?: string; ts?: Date; firma?: 'valida' | 'invalida' } = {},
) {
  const body = JSON.stringify(payload);
  const id = opts.msgId ?? `msg_${payload.transactionId as string}`;
  const ts = opts.ts ?? new Date();
  const firma = opts.firma === 'invalida' ? 'v1,AAAA' : firmador.sign(id, ts, body);
  return {
    rawBody: Buffer.from(body),
    headers: {
      'webhook-id': id,
      'webhook-timestamp': String(Math.floor(ts.getTime() / 1000)),
      'webhook-signature': firma,
    },
  };
}

const pago = (transactionId: string, extra: Record<string, unknown> = {}) => ({
  ...fixture, transactionId, codiQrId: QR_ID, amount: MONTO / 100, ...extra,
});

describe('webhook codi.qr.payment_received (IDEA §5)', () => {
  it('rejects_invalid_signature_without_changes', async () => {
    const { repo, cobro, ahora } = await setup();
    const res = await procesarPeyWebhook({ repo, secret: SECRET, ahora }, pedido(pago('TX1'), { firma: 'invalida' }));
    expect(res.status).toBe(401);

    const viejo = await procesarPeyWebhook(
      { repo, secret: SECRET, ahora },
      pedido(pago('TX2'), { ts: new Date(Date.now() - 3600_000) }),
    );
    expect(viejo.status).toBe(401);

    expect((await repo.getCobro(cobro.id))?.estado).toBe('PENDIENTE');
    expect(await repo.listPagosCodi(cobro.id)).toHaveLength(0);
    expect((await repo.resumenDia(cobro.comercio_id, diaMexico(new Date()))).num_ventas).toBe(0);
  });

  it('valid_payment_marks_cobro_paid_and_creates_one_sale', async () => {
    const { repo, cobro, comercio, ahora } = await setup();
    const res = await procesarPeyWebhook({ repo, secret: SECRET, ahora }, pedido(pago('TX1')));
    expect(res.status).toBe(200);

    const cobroHoy = await repo.getCobro(cobro.id);
    expect(cobroHoy?.estado).toBe('PAGADO');
    expect(cobroHoy?.pagado_en).not.toBeNull();

    const pagos = await repo.listPagosCodi(cobro.id);
    expect(pagos).toHaveLength(1);
    expect(pagos[0]).toMatchObject({ transaction_id: 'TX1', monto_centavos: MONTO, es_adicional: false, requiere_revision: false });

    const resumen = await repo.resumenDia(comercio.id, diaMexico(new Date()));
    expect(resumen.num_ventas).toBe(1);
    expect(resumen.codi).toBe(MONTO);
  });

  it('duplicate_delivery_creates_no_second_sale', async () => {
    const { repo, comercio, ahora } = await setup();
    const primero = pedido(pago('TX1'), { msgId: 'msg_1' });
    expect((await procesarPeyWebhook({ repo, secret: SECRET, ahora }, primero)).status).toBe(200);
    // Mismo webhook-id (reintento de Pey)
    expect((await procesarPeyWebhook({ repo, secret: SECRET, ahora }, primero)).status).toBe(200);
    // Otro webhook-id pero el mismo transactionId
    expect((await procesarPeyWebhook({ repo, secret: SECRET, ahora }, pedido(pago('TX1'), { msgId: 'msg_2' }))).status).toBe(200);

    expect((await repo.resumenDia(comercio.id, diaMexico(new Date()))).num_ventas).toBe(1);
  });

  it('second_payment_on_same_qr_is_marked_additional', async () => {
    const { repo, cobro, comercio, ahora } = await setup();
    await procesarPeyWebhook({ repo, secret: SECRET, ahora }, pedido(pago('TX1')));
    const res = await procesarPeyWebhook({ repo, secret: SECRET, ahora }, pedido(pago('TX2')));
    expect(res.status).toBe(200);

    const pagos = await repo.listPagosCodi(cobro.id);
    const adicional = pagos.find((p) => p.transaction_id === 'TX2');
    expect(adicional).toMatchObject({ es_adicional: true, requiere_revision: true });
    expect((await repo.resumenDia(comercio.id, diaMexico(new Date()))).num_ventas).toBe(2);
  });

  it('late_payment_on_expired_cobro_is_flagged_for_review', async () => {
    const { repo, cobro, ahora } = await setup({ expiration_s: 600 });
    const despues = () => new Date(Date.now() + 700_000); // pasa creado_en + 600 s
    const res = await procesarPeyWebhook({ repo, secret: SECRET, ahora: despues }, pedido(pago('TX9')));
    expect(res.status).toBe(200);
    const pagos = await repo.listPagosCodi(cobro.id);
    expect(pagos[0]).toMatchObject({ transaction_id: 'TX9', es_adicional: false, requiere_revision: true });
    void ahora;
  });

  it('redelivery_after_partial_failure_completes_sale', async () => {
    const repo = new FakeRepo();
    const comercio = await repo.insertComercio({
      nombre_negocio: 'Frutas Don José', nombre_contacto: 'José', telefono: '5512345678',
      pin_hash: 'hash-de-prueba', giro: null, modo_asistido: false, pey_bank_account_id: null,
    });
    const cobro = await repo.insertCobro({
      comercio_id: comercio.id, monto_centavos: MONTO, concepto: 'Frutas y verduras', num_ref: '1234567',
      pey_qr_id: QR_ID, qr_string: 'qr-de-prueba', expiration_s: 600, expira_en: new Date(Date.now() + 600_000),
    });
    // La primera entrega falla al insertar la venta (p. ej. caída de la base).
    const insertVenta = repo.insertVenta.bind(repo);
    let fallos = 1;
    repo.insertVenta = async (v) => {
      if (fallos-- > 0) throw new Error('db caída');
      return insertVenta(v);
    };
    const ahora = () => new Date();
    const entrega = pedido(pago('TX5'), { msgId: 'msg_5' });

    await expect(procesarPeyWebhook({ repo, secret: SECRET, ahora }, entrega)).rejects.toThrow('db caída');
    // El reenvío de Pey debe completar la venta, no responder 2xx sin nada.
    expect((await procesarPeyWebhook({ repo, secret: SECRET, ahora }, entrega)).status).toBe(200);

    expect((await repo.getCobro(cobro.id))?.estado).toBe('PAGADO');
    expect((await repo.listPagosCodi(cobro.id))).toHaveLength(1);
    const [registro] = await repo.listPagosCodi(cobro.id);
    expect(registro).toMatchObject({ transaction_id: 'TX5', es_adicional: false, requiere_revision: false });
    expect((await repo.resumenDia(comercio.id, diaMexico(new Date()))).num_ventas).toBe(1);
  });

  it('amount_mismatch_leaves_cobro_pending', async () => {
    const { repo, cobro, ahora } = await setup();
    const res = await procesarPeyWebhook({ repo, secret: SECRET, ahora }, pedido(pago('TX3', { amount: 99 })));
    expect(res.status).toBe(200);
    expect((await repo.getCobro(cobro.id))?.estado).toBe('PENDIENTE');
    expect(await repo.listPagosCodi(cobro.id)).toHaveLength(0);
  });
});
