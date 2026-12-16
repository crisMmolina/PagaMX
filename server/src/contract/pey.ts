// Formas de Pey que consumimos (https://docs.pey.mx). Montos de Pey en MXN; aquí se convierten a centavos.
import { z } from 'zod';
import { mxnACentavos } from './money.js';

/** Respuesta 201 de POST /codi/qr. */
export const PeyQrCreateResponse = z.object({
  id: z.string().min(1), // IDC de Banxico
  qrString: z.string().min(1),
  qrImage: z.string().nullable().optional(),
});

/** Payload de `codi.qr.payment_received` (docs.pey.mx/en/docs/webhooks/codi/qr/). */
export const PeyPaymentReceived = z
  .object({
    type: z.literal('codi.qr.payment_received'),
    transactionId: z.string().min(1),
    codiQrId: z.string().min(1),
    amount: z.number().positive(), // MXN
    numRef: z.string(),
    concept: z.string().nullable().optional(),
    datePaid: z.number().int(),
    bankAccountId: z.string().nullable().optional(),
    apiKeyId: z.string().nullable().optional(),
    metadata: z.record(z.string(), z.unknown()).nullable().optional(),
  })
  .transform((e) => ({ ...e, amount_centavos: mxnACentavos(e.amount) }));

export type PeyPaymentReceivedEvent = z.infer<typeof PeyPaymentReceived>;
