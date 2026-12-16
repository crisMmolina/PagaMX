import { describe, it, expect } from 'vitest';
import { createPeyHttpClient } from './pey-http-client.js';
import { PeyError } from './errors.js';

describe('PeyHttpClient (fetch real a Pey, clave solo en el servidor)', () => {
  it('pey_http_client_sends_bearer_and_mxn_amount', async () => {
    const llamadas: { url: string; init: RequestInit }[] = [];
    const fetchFalso: typeof fetch = async (url, init) => {
      llamadas.push({ url: String(url), init: init! });
      return new Response(JSON.stringify({ id: 'AB12CD34EF', qrString: '{"TYP":1}', qrImage: null }), {
        status: 201,
        headers: { 'content-type': 'application/json' },
      });
    };
    const pey = createPeyHttpClient({ apiKey: 'llave-de-prueba', fetch: fetchFalso });

    const r = await pey.crearQr({
      amount_centavos: 8500,
      concept: 'Frutas y verduras Don José',
      numRef: '1234567',
      expiration: 600,
      metadata: { cobroId: 'c-1' },
    });

    expect(r.id).toBe('AB12CD34EF');
    expect(llamadas[0]!.url).toBe('https://api.pey.mx/codi/qr');
    expect((llamadas[0]!.init.headers as Record<string, string>).Authorization).toBe('Bearer llave-de-prueba');
    const cuerpo = JSON.parse(String(llamadas[0]!.init.body));
    expect(cuerpo.amount).toBe(85);
    expect(cuerpo.numRef).toBe('1234567');
    expect(cuerpo.expiration).toBe(600);
    expect(cuerpo.metadata).toEqual({ cobroId: 'c-1' });
  });

  it('pey_http_client_throws_peyerror_on_429_and_5xx', async () => {
    for (const status of [429, 500]) {
      const pey = createPeyHttpClient({
        apiKey: 'x',
        fetch: async () => new Response('{}', { status }),
      });
      await expect(
        pey.crearQr({ amount_centavos: 100, concept: 'c', numRef: '1', expiration: 600 }),
      ).rejects.toBeInstanceOf(PeyError);
    }
  });
});

describe('errores de Pey con detalle', () => {
  it('pey_error_keeps_type_and_message', async () => {
    const pey = createPeyHttpClient({
      apiKey: 'x',
      fetch: async () =>
        new Response(
          JSON.stringify({ error: { message: 'API key does not have CoDi enabled', type: 'INVALID_STATE', requestId: 'r1' } }),
          { status: 400, headers: { 'content-type': 'application/json' } },
        ),
    });
    const err = await pey
      .crearQr({ amount_centavos: 100, concept: 'c', numRef: '1', expiration: 600 })
      .then(() => null, (e: unknown) => e);
    expect(err).toBeInstanceOf(PeyError);
    expect((err as PeyError).status).toBe(400);
    expect((err as PeyError).tipo).toBe('INVALID_STATE');
    expect((err as PeyError).message).toContain('API key does not have CoDi enabled');
  });
});
