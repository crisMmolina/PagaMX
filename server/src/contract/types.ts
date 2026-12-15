// Contrato compartido (IDEA.md §5–§6). Montos SIEMPRE en centavos enteros.
// Fechas: Date en memoria; PgRepo las mapea desde timestamptz.
import { z } from 'zod';

export const ESTADOS_COBRO = ['PENDIENTE', 'PAGADO', 'RECHAZADO', 'EXPIRADO'] as const;
export type EstadoCobro = (typeof ESTADOS_COBRO)[number];

export const METODOS_VENTA = ['EFECTIVO', 'CODI'] as const;
export type MetodoVenta = (typeof METODOS_VENTA)[number];

export const ORIGENES_VENTA = ['app', 'offline_sync', 'demo_data'] as const;
export type OrigenVenta = (typeof ORIGENES_VENTA)[number];

export const EXPIRACION_MIN_S = 360;
export const EXPIRACION_DEFAULT_S = 600;

export interface Comercio {
  id: string;
  nombre_negocio: string;
  nombre_contacto: string;
  telefono: string;
  pin_hash: string;
  giro: string | null;
  modo_asistido: boolean;
  pey_bank_account_id: string | null;
  creado_en: Date;
}
export type NuevoComercio = Omit<Comercio, 'id' | 'creado_en'>;

export interface Cobro {
  id: string;
  comercio_id: string;
  monto_centavos: number;
  concepto: string;
  num_ref: string;
  pey_qr_id: string | null; // IDC de Banxico (Pey `id`)
  qr_string: string | null;
  expiration_s: number;
  expira_en: Date;
  estado: EstadoCobro;
  creado_en: Date;
  pagado_en: Date | null;
}
export type NuevoCobro = Omit<Cobro, 'id' | 'creado_en' | 'estado' | 'pagado_en'>;

export interface PagoCodi {
  transaction_id: string; // ULID, UNIQUE
  cobro_id: string | null;
  pey_qr_id: string; // codiQrId
  monto_centavos: number;
  date_paid: Date;
  num_ref: string;
  tracking_key: string | null;
  bank_code: string | null;
  es_adicional: boolean;
  /** true si llega sobre un cobro ya PAGADO o EXPIRADO: se registra y se marca para conciliar (IDEA §5.4–5.5). */
  requiere_revision: boolean;
  recibido_en: Date;
}
export type NuevoPagoCodi = Omit<PagoCodi, 'recibido_en'>;

export interface EventoWebhook {
  webhook_id: string; // UNIQUE (idempotencia)
  tipo: string;
  firma_valida: boolean;
  payload: Record<string, unknown>; // sin datos sensibles
  recibido_en: Date;
  procesado_en: Date | null;
}
export type NuevoEventoWebhook = Omit<EventoWebhook, 'recibido_en' | 'procesado_en'>;

export interface Venta {
  id: string;
  comercio_id: string;
  metodo: MetodoVenta;
  monto_centavos: number;
  cobro_id: string | null;
  transaction_id: string | null;
  client_uuid: string; // UNIQUE
  registrada_en: Date;
  origen: OrigenVenta;
}
// registrada_en opcional: lo fija el repo; los tests lo fijan para controlar el día.
export type NuevaVenta = Omit<Venta, 'id' | 'registrada_en'> & { registrada_en?: Date };

export interface ResumenDia {
  fecha: string; // YYYY-MM-DD, America/Mexico_City
  total: number; // centavos
  efectivo: number; // centavos
  codi: number; // centavos
  pct_efectivo: number; // 1 decimal
  pct_codi: number; // 1 decimal; pct_efectivo + pct_codi = 100
  num_ventas: number;
  num_digitales: number;
}

// ---- Requests de IDEA §4 (validación en el borde HTTP) ----
const montoCentavos = z.number().int().positive();

export const RegistroBody = z.object({
  nombre_negocio: z.string().min(1).max(80),
  nombre_contacto: z.string().min(1).max(80),
  telefono: z.string().regex(/^[0-9]{10}$/),
  pin: z.string().regex(/^[0-9]{4,6}$/),
  giro: z.string().max(60).optional(),
});
export const LoginBody = z.object({
  telefono: z.string().regex(/^[0-9]{10}$/),
  pin: z.string().regex(/^[0-9]{4,6}$/),
});
export const CrearCobroBody = z.object({
  monto_centavos: montoCentavos,
  concepto: z.string().min(1).max(40),
  expiration_s: z.number().int().min(EXPIRACION_MIN_S).default(EXPIRACION_DEFAULT_S),
});
export const VentaEfectivoBody = z.object({
  monto_centavos: montoCentavos,
  client_uuid: z.uuid(),
});
export const ResumenDiaQuery = z.object({
  dia: z.string().regex(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/).optional(),
});

// ---- Respuestas de IDEA §4 (lo que sale por la API; sin pin_hash ni campos internos) ----
const fecha = z.date();
const idUuid = z.uuid();

export const ComercioRespuesta = z.object({
  id: idUuid,
  nombre_negocio: z.string(),
  nombre_contacto: z.string(),
  telefono: z.string(),
  giro: z.string().nullable(),
  modo_asistido: z.boolean(),
  pey_bank_account_id: z.string().nullable(),
  creado_en: fecha,
});
export const CobroRespuesta = z.object({
  id: idUuid,
  monto_centavos: montoCentavos,
  concepto: z.string(),
  num_ref: z.string(),
  qr_string: z.string().nullable(),
  expira_en: fecha,
  estado: z.enum(ESTADOS_COBRO), // efectivo: estadoEfectivo(cobro, ahora)
  pagado_en: fecha.nullable(),
  creado_en: fecha,
});
export const VentaRespuesta = z.object({
  id: idUuid,
  metodo: z.enum(METODOS_VENTA),
  monto_centavos: montoCentavos,
  cobro_id: idUuid.nullable(),
  registrada_en: fecha,
  origen: z.enum(ORIGENES_VENTA),
});
export const ResumenDiaRespuesta = z.object({
  fecha: z.string(),
  total: z.number().int().nonnegative(),
  efectivo: z.number().int().nonnegative(),
  codi: z.number().int().nonnegative(),
  pct_efectivo: z.number(),
  pct_codi: z.number(),
  num_ventas: z.number().int().nonnegative(),
  num_digitales: z.number().int().nonnegative(),
});
/** GET /api/ventas?dia=: resumen + historial con el estado de cada cobro. */
export const VentasDiaRespuesta = z.object({
  resumen: ResumenDiaRespuesta,
  historial: z.array(
    VentaRespuesta.extend({ cobro_estado: z.enum(ESTADOS_COBRO).nullable() }),
  ),
});
