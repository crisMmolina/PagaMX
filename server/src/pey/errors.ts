/** Error al hablar con Pey (429, 5xx, red). El servidor lo convierte en 502; nunca llega la llave al cliente. */
export class PeyError extends Error {
  readonly status: number;
  /** Tipo de error que devuelve Pey (p. ej. INVALID_STATE), si lo trae. */
  readonly tipo?: string;
  constructor(status: number, message: string, tipo?: string) {
    super(message);
    this.name = 'PeyError';
    this.status = status;
    this.tipo = tipo;
  }
}
