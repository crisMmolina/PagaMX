import { describe, it, expect } from 'vitest';
import { PeyPaymentReceived } from './pey.js';

describe('PeyPaymentReceived acepta los null que manda Pey', () => {
  it('parsea el payload real con bankAccountId: null', () => {
    const r = PeyPaymentReceived.safeParse({
      amount: 0.01, apiKeyId: 'k', bankAccountId: null, codiQrId: '35af397c69', concept: 'c',
      datePaid: 1797398299, numRef: '7893672', transactionId: 't1', type: 'codi.qr.payment_received',
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.amount_centavos).toBe(1);
  });
});
