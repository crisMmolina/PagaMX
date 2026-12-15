/** Texto del teclado («85», «8.5», «85.25») → centavos enteros; null si no es un monto positivo válido. */
export function montoACentavos(texto: string): number | null {
  if (!/^\d+(\.\d{0,2})?$/.test(texto)) return null;
  const [pesos, decimales = ''] = texto.split('.');
  const centavos = Number(pesos) * 100 + Number((decimales + '0').slice(0, 2));
  return centavos > 0 ? centavos : null;
}
