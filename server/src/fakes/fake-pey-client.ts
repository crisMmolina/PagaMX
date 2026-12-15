// Pey en memoria para tests. Registra lo que se le pidió y permite simular transacciones.
import { randomUUID } from 'node:crypto';
import type { PeyClient, PeyQrCreateInput, PeyQrCreated, PeyTransaction } from '../contract/ports.js';

export class FakePeyClient implements PeyClient {
  readonly qrs: PeyQrCreateInput[] = [];
  private transacciones = new Map<string, PeyTransaction>();

  async crearQr(input: PeyQrCreateInput): Promise<PeyQrCreated> {
    this.qrs.push(input);
    const id = randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase();
    return { id, qrString: JSON.stringify({ TYP: 1, v: '01', ic: 0, IDC: id }), qrImage: null };
  }

  async getTransaction(transactionId: string): Promise<PeyTransaction | null> {
    return this.transacciones.get(transactionId) ?? null;
  }

  /** Simula un pago ya registrado en Pey (para el fallback de GET /transaction). */
  registrarTransaccion(t: PeyTransaction): void {
    this.transacciones.set(t.id, t);
  }
}
