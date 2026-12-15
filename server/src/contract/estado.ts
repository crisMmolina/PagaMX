import type { Cobro, EstadoCobro } from './types.js';

/**
 * Estado efectivo de un cobro, calculado al leer (sin cron).
 * PENDIENTE sin pago y con creado_en + expiration_s cumplido => EXPIRADO.
 * PAGADO solo llega por webhook firmado (o fallback a la API de Pey): nunca se deriva aquí.
 */
export function estadoEfectivo(cobro: Cobro, ahora: Date): EstadoCobro {
  if (cobro.estado !== 'PENDIENTE') return cobro.estado;
  const vence = cobro.creado_en.getTime() + cobro.expiration_s * 1000;
  return ahora.getTime() >= vence ? 'EXPIRADO' : 'PENDIENTE';
}
