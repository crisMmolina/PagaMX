// Helpers puros de Inicio: formateo del total del día y etiqueta de datos de ejemplo.
export interface ResumenInicioDatos {
  resumen: { total: number };
  historial: ReadonlyArray<{ origen: 'app' | 'offline_sync' | 'demo_data' }>;
}

/** Formatea centavos en pesos MXN («$2,450.00»). */
export function formatoMontoInicio(centavos: number): string {
  return `$${(centavos / 100).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Calcula etiqueta y monto de la tarjeta principal de Inicio según /api/ventas?dia=hoy. */
export function tarjetaResumenInicio(datos: ResumenInicioDatos | null): { label: string; amount: string } {
  if (!datos) return { label: 'Cobrado hoy', amount: '—' };
  const tieneDemo = datos.historial.some((v) => v.origen === 'demo_data');
  return {
    label: tieneDemo ? 'Cobrado hoy · datos de ejemplo' : 'Cobrado hoy',
    amount: formatoMontoInicio(datos.resumen.total),
  };
}
