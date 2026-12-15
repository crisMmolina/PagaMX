// Dinero: enteros en centavos. Pey manda montos en MXN (number) con como máximo 2 decimales.
export const TZ_DIA = 'America/Mexico_City';

export function mxnACentavos(mxn: number): number {
  const centavos = Math.round(mxn * 100);
  if (!Number.isFinite(mxn) || Math.abs(centavos - mxn * 100) > 1e-6) {
    throw new Error(`monto MXN inválido (máximo 2 decimales): ${mxn}`);
  }
  return centavos;
}

export function centavosAMxn(centavos: number): number {
  return centavos / 100;
}

/** Día calendario YYYY-MM-DD en America/Mexico_City. */
export function diaMexico(fecha: Date): string {
  return fecha.toLocaleDateString('en-CA', { timeZone: TZ_DIA });
}

/** Porcentajes con 1 decimal; pct_efectivo + pct_codi = 100 exacto. */
export function porcentajes(efectivo: number, total: number): { pct_efectivo: number; pct_codi: number } {
  if (total <= 0) return { pct_efectivo: 0, pct_codi: 0 };
  const pct_efectivo = Math.round((efectivo * 1000) / total) / 10;
  return { pct_efectivo, pct_codi: Math.round((100 - pct_efectivo) * 10) / 10 };
}
