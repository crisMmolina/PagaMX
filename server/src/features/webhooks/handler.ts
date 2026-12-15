// Webhook codi.qr.payment_received (IDEA §5.2–5.5). Única vía que marca un cobro como PAGADO.
import { randomUUID } from 'node:crypto';
import { Webhook } from 'standardwebhooks';
import type { Repo } from '../../contract/ports.js';
import { DuplicateKeyError } from '../../contract/errors.js';
import { PeyPaymentReceived } from '../../contract/pey.js';
import { estadoEfectivo } from '../../contract/estado.js';

export interface WebhookDeps {
  repo: Repo;
  /** whsec_… de Standard Webhooks (PEY_WEBHOOK_SECRET). Nunca se loguea. */
  secret: string;
  ahora?: () => Date;
}

export interface WebhookInput {
  headers: Record<string, string | undefined>;
  /** Cuerpo crudo (Buffer) tal como llegó: la firma se verifica sobre estos bytes. */
  rawBody: Buffer;
}

export interface WebhookResult {
  status: number;
  body: unknown;
}

const OK: WebhookResult = { status: 200, body: { ok: true } };

export async function procesarPeyWebhook(deps: WebhookDeps, input: WebhookInput): Promise<WebhookResult> {
  const { repo } = deps;
  const ahora = deps.ahora?.() ?? new Date();

  // 1) Firma Standard Webhooks sobre el cuerpo crudo; si falla, no cambia nada.
  const headers: Record<string, string> = {};
  for (const [k, v] of Object.entries(input.headers)) if (v !== undefined) headers[k] = v;
  let crudo: unknown;
  try {
    crudo = new Webhook(deps.secret).verify(input.rawBody, headers);
  } catch {
    return { status: 401, body: { error: 'firma_invalida' } };
  }

  // 2) Forma del evento (montos a centavos enteros).
  const parsed = PeyPaymentReceived.safeParse(crudo);
  if (!parsed.success) return OK; // otro tipo de evento o forma no soportada: se ignora sin cambios
  const evento = parsed.data;
  const webhookId = headers['webhook-id'] as string;

  // 3) Registro del evento (webhook_id UNIQUE). Un reenvío NO se descarta: cada paso siguiente es
  // idempotente por UNIQUE, así un reintento completa lo que un fallo parcial dejó a medias.
  try {
    await repo.insertEventoWebhook({
      webhook_id: webhookId,
      tipo: evento.type,
      firma_valida: true,
      // Sin datos sensibles: ni metadata, ni CLABE, ni email.
      payload: { transactionId: evento.transactionId, codiQrId: evento.codiQrId, amount: evento.amount, numRef: evento.numRef, datePaid: evento.datePaid },
    });
  } catch (e) {
    if (!(e instanceof DuplicateKeyError)) throw e;
  }

  const cobro = await repo.getCobroPorQrId(evento.codiQrId);
  if (!cobro) return OK; // QR desconocido: nada que confirmar

  const datePaid = new Date(evento.datePaid * 1000);
  const buscarPago = async () =>
    (await repo.listPagosCodi(cobro.id)).find((p) => p.transaction_id === evento.transactionId);

  // 4) Pago registrado (por este intento o uno anterior fallido): su clasificación ya está fijada.
  let pago = await buscarPago();
  if (!pago) {
    const yaPagado = cobro.estado === 'PAGADO';
    const expirado = !yaPagado && estadoEfectivo(cobro, ahora) === 'EXPIRADO';
    // Monto distinto de un cobro aún no pagado: no confirma nada.
    if (!yaPagado && evento.amount_centavos !== cobro.monto_centavos) return OK;
    // transaction_id UNIQUE: si otra entrega concurrente ya lo insertó, se reutiliza su fila.
    try {
      await repo.insertPagoCodi({
        transaction_id: evento.transactionId,
        cobro_id: cobro.id,
        pey_qr_id: evento.codiQrId,
        monto_centavos: evento.amount_centavos,
        date_paid: datePaid,
        num_ref: evento.numRef,
        tracking_key: null,
        bank_code: null,
        es_adicional: yaPagado,
        requiere_revision: yaPagado || expirado,
      });
    } catch (e) {
      if (!(e instanceof DuplicateKeyError)) throw e;
    }
    pago = await buscarPago();
    if (!pago) throw new Error(`pago ${evento.transactionId} no quedó registrado`);
  }

  // 5) El cobro pasa a PAGADO una sola vez. Un pago adicional ya lo encuentra PAGADO.
  if (cobro.estado !== 'PAGADO') {
    await repo.actualizarCobro(cobro.id, { estado: 'PAGADO', pagado_en: datePaid });
  }

  // 6) Cada transactionId cuenta como una venta CODI (transaction_id UNIQUE: no se duplica).
  try {
    await repo.insertVenta({
      comercio_id: cobro.comercio_id,
      metodo: 'CODI',
      monto_centavos: pago.monto_centavos,
      cobro_id: cobro.id,
      transaction_id: evento.transactionId,
      client_uuid: randomUUID(),
      origen: 'app',
      registrada_en: ahora,
    });
  } catch (e) {
    if (!(e instanceof DuplicateKeyError)) throw e;
  }

  await repo.marcarEventoProcesado(webhookId, ahora);
  return OK;
}
