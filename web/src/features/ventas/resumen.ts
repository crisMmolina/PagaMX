// Helpers puros de «Mis ventas»: montos en centavos → texto, y etiquetas del historial.
export type EstadoApi = 'PENDIENTE' | 'PAGADO' | 'RECHAZADO' | 'EXPIRADO';
export type EstadoChip = 'pendiente' | 'pagado' | 'rechazado' | 'expirado';

export function formatMXN(centavos: number): string {
  const pesos = centavos / 100;
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(pesos);
}

export function estadoChip(estado: EstadoApi | null): EstadoChip | null {
  return estado ? (estado.toLowerCase() as EstadoChip) : null;
}

export function etiquetaOrigen(origen: 'app' | 'offline_sync' | 'demo_data'): string | null {
  return origen === 'demo_data' ? 'Datos de ejemplo' : null;
}

export function etiquetaMetodo(metodo: 'EFECTIVO' | 'CODI'): string {
  return metodo === 'EFECTIVO' ? 'Efectivo' : 'CoDi';
}
