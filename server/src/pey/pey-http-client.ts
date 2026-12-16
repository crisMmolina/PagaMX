// Cliente real de Pey (https://docs.pey.mx). La llave viene del entorno del servidor y nunca sale al cliente.
import type { PeyClient, PeyQrCreateInput, PeyQrCreated, PeyTransaction } from '../contract/ports.js';
import { PeyQrCreateResponse } from '../contract/pey.js';
import { centavosAMxn } from '../contract/money.js';
import { PeyError } from './errors.js';

const BASE_URL = 'https://api.pey.mx';

export function createPeyHttpClient(opts: { apiKey: string; fetch?: typeof fetch }): PeyClient {
  const doFetch = opts.fetch ?? fetch;
  const headers = {
    Authorization: `Bearer ${opts.apiKey}`,
    'Content-Type': 'application/json',
  };

  return {
    async crearQr(input: PeyQrCreateInput): Promise<PeyQrCreated> {
      let res: Response;
      try {
        res = await doFetch(`${BASE_URL}/codi/qr`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            amount: centavosAMxn(input.amount_centavos), // Pey recibe MXN
            concept: input.concept,
            numRef: input.numRef,
            expiration: input.expiration,
            metadata: input.metadata,
            bankAccountId: input.bankAccountId,
          }),
        });
      } catch {
        throw new PeyError(503, 'No se pudo conectar con Pey');
      }
      if (!res.ok) {
        // Pey manda { error: { message, type, requestId } }; se conserva para diagnosticar (p. ej. INVALID_STATE).
        const cuerpo = (await res.json().catch(() => null)) as { error?: { message?: string; type?: string } } | null;
        const msg = cuerpo?.error?.message ?? `Pey respondió ${res.status}`;
        throw new PeyError(res.status, msg, cuerpo?.error?.type);
      }
      const json = PeyQrCreateResponse.parse(await res.json());
      return { id: json.id, qrString: json.qrString, qrImage: json.qrImage ?? null };
    },

    async getTransaction(_transactionId: string): Promise<PeyTransaction | null> {
      // [To validate] Forma de GET /transaction/{id} sin verificar contra docs.pey.mx; lo cierra PMX-007 (respaldo).
      throw new Error('getTransaction: forma de respuesta de Pey pendiente de validar (PMX-003)');
    },
  };
}
