import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { PeyPaymentReceived, PeyQrCreateResponse } from './pey.js';
import { mxnACentavos } from './money.js';

const fixture = (name: string) =>
  JSON.parse(readFileSync(new URL(`../../test/fixtures/pey/${name}`, import.meta.url), 'utf8'));

describe('formas de Pey (fixtures derivados de docs.pey.mx)', () => {
  it('pey_fixtures_parse_and_amount_is_integer_centavos', () => {
    expect(PeyQrCreateResponse.parse(fixture('codi-qr-create.response.json')).id).toBe('AB12CD34EF');
    const evento = PeyPaymentReceived.parse(fixture('codi-qr-payment-received.webhook.json'));
    expect(evento.amount_centavos).toBe(15000);
    expect(evento.codiQrId).toBe('35a13c183a');
  });

  it('mxn_to_centavos_rejects_more_than_two_decimals', () => {
    expect(mxnACentavos(85)).toBe(8500);
    expect(() => mxnACentavos(85.123)).toThrow();
  });
});
