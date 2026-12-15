// Puertos: PagoCodi/Pey y persistencia. Implementaciones: PeyHttpClient (PMX-005), FakePeyClient,
// PgRepo (server/src/db) y FakeRepo (server/src/fakes). Los tests usan Fakes, no mocks.
import type {
  Cobro, Comercio, EstadoCobro, EventoWebhook, NuevaVenta, NuevoCobro, NuevoComercio,
  NuevoEventoWebhook, NuevoPagoCodi, PagoCodi, ResumenDia, Venta,
} from './types.js';

export interface PeyQrCreateInput {
  amount_centavos: number; // dominio: centavos. El adaptador envía amount = amount_centavos/100 (MXN) a Pey
  concept: string; // <= 40 caracteres
  numRef: string; // ^[0-9]{1,7}$
  expiration: number; // segundos; >= 360 cuando se usa; default 600
  metadata?: Record<string, string | number | boolean | null>; // p. ej. { cobroId }
  bankAccountId?: string;
}
export interface PeyQrCreated {
  id: string; // IDC de Banxico
  qrString: string;
  qrImage?: string | null;
}
export interface PeyTransaction {
  id: string; // ULID
  status: 'PENDING' | 'PAID';
  amount_centavos: number; // dominio: centavos (Pey manda `amount` en MXN)
  datePaid: Date | null;
}

export interface PeyClient {
  crearQr(input: PeyQrCreateInput): Promise<PeyQrCreated>;
  getTransaction(transactionId: string): Promise<PeyTransaction | null>;
}

export interface Repo {
  insertComercio(c: NuevoComercio): Promise<Comercio>;
  getComercio(id: string): Promise<Comercio | null>;
  getComercioPorTelefono(telefono: string): Promise<Comercio | null>;

  insertCobro(c: NuevoCobro): Promise<Cobro>;
  getCobro(id: string): Promise<Cobro | null>;
  getCobroPorQrId(peyQrId: string): Promise<Cobro | null>;
  listCobros(comercioId: string): Promise<Cobro[]>;
  actualizarCobro(
    id: string,
    cambios: Partial<{ estado: EstadoCobro; pagado_en: Date | null; pey_qr_id: string; qr_string: string }>,
  ): Promise<Cobro>;

  /** Lanza DuplicateKeyError si transaction_id ya existe. */
  insertPagoCodi(p: NuevoPagoCodi): Promise<PagoCodi>;
  listPagosCodi(cobroId: string): Promise<PagoCodi[]>;

  /** Lanza DuplicateKeyError si webhook_id ya existe. */
  insertEventoWebhook(e: NuevoEventoWebhook): Promise<EventoWebhook>;
  marcarEventoProcesado(webhookId: string, procesadoEn: Date): Promise<void>;

  /** Lanza DuplicateKeyError si client_uuid o transaction_id ya existen. */
  insertVenta(v: NuevaVenta): Promise<Venta>;
  listVentas(comercioId: string, fecha: string): Promise<Venta[]>;

  /** fecha = YYYY-MM-DD en America/Mexico_City. */
  resumenDia(comercioId: string, fecha: string): Promise<ResumenDia>;
}
