import { describe, it, expect } from 'vitest';
import { FakeRepo } from './fake-repo.js';
import { DuplicateKeyError } from '../contract/errors.js';

const ahora = new Date('2026-12-14T18:00:00-06:00');

const pago = (transaction_id: string) => ({
  transaction_id,
  cobro_id: null,
  pey_qr_id: '35a13c183a',
  monto_centavos: 15000,
  date_paid: ahora,
  num_ref: '34567',
  tracking_key: null,
  bank_code: '40012',
  es_adicional: false,
  requiere_revision: false,
});

describe('FakeRepo uniqueness (IDEA §5 idempotencia)', () => {
  it('fake_repo_rejects_duplicate_transaction_id', async () => {
    const repo = new FakeRepo();
    await repo.insertPagoCodi(pago('01M3QR8H0RH0XBCKYYD242YXNV'));
    await expect(repo.insertPagoCodi(pago('01M3QR8H0RH0XBCKYYD242YXNV'))).rejects.toBeInstanceOf(DuplicateKeyError);
  });

  it('fake_repo_rejects_duplicate_webhook_id', async () => {
    const repo = new FakeRepo();
    const evento = { webhook_id: 'msg_1', tipo: 'codi.qr.payment_received', firma_valida: true, payload: {} };
    await repo.insertEventoWebhook(evento);
    await expect(repo.insertEventoWebhook(evento)).rejects.toBeInstanceOf(DuplicateKeyError);
  });

  it('pago_tardio_queda_marcado_para_revision', async () => {
    const repo = new FakeRepo();
    await repo.insertPagoCodi({ ...pago('01TARDIO0000000000000000000'), cobro_id: 'cobro-expirado', es_adicional: true, requiere_revision: true });
    const [p] = await repo.listPagosCodi('cobro-expirado');
    expect(p.requiere_revision).toBe(true);
    expect(p.es_adicional).toBe(true);
  });
});

describe('FakeRepo resumen del día', () => {
  it('resumen_dia_sums_cents_by_method_and_percentages_add_to_100', async () => {
    const repo = new FakeRepo();
    const base = { comercio_id: 'c1', cobro_id: null, transaction_id: null, origen: 'app' as const, registrada_en: ahora };
    await repo.insertVenta({ ...base, client_uuid: '11111111-1111-4111-8111-111111111111', metodo: 'EFECTIVO', monto_centavos: 10000 });
    await repo.insertVenta({ ...base, client_uuid: '22222222-2222-4222-8222-222222222222', metodo: 'EFECTIVO', monto_centavos: 5000 });
    await repo.insertVenta({ ...base, client_uuid: '33333333-3333-4333-8333-333333333333', metodo: 'CODI', monto_centavos: 3000 });

    const r = await repo.resumenDia('c1', '2026-12-14');
    expect(r.total).toBe(18000);
    expect(r.efectivo).toBe(15000);
    expect(r.codi).toBe(3000);
    expect(r.num_ventas).toBe(3);
    expect(r.num_digitales).toBe(1);
    expect(r.pct_efectivo).toBe(83.3);
    expect(r.pct_codi).toBe(16.7);
    expect(Number((r.pct_efectivo + r.pct_codi).toFixed(1))).toBe(100);
  });
});
