/** Error al hablar con Pey (429, 5xx, red). El servidor lo convierte en 502; nunca llega la llave al cliente. */
export class PeyError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'PeyError';
    this.status = status;
  }
}
