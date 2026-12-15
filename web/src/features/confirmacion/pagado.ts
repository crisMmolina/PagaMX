// Formato del monto de la pantalla Pagado (centavos → «$85.00»).
export function formatoPago(centavos: number): string {
  return `$${(centavos / 100).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
