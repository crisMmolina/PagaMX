import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { createCobrosRouter, type CobrosDeps } from './router.js';
import { FakeRepo } from '../../fakes/fake-repo.js';
import { FakePeyClient } from '../../fakes/fake-pey-client.js';
import { PeyError } from '../../pey/errors.js';
import type { PeyQrCreateInput } from '../../contract/ports.js';

// Sesión de prueba: el encabezado x-test-comercio hace de cookie de sesión (PMX-005 pone la real).
function montar(overrides: Partial<CobrosDeps> = {}, reloj = { t: Date.now() }) {
  const repo = new FakeRepo();
  const pey = new FakePeyClient();
  const app = express();
  app.use(express.json());
  app.use(
    '/api/cobros',
    createCobrosRouter({
      repo,
      pey,
      comercioDeSesion: (req) => (req.headers['x-test-comercio'] as string | undefined) ?? null,
      ahora: () => new Date(reloj.t),
      ...overrides,
    }),
  );
  return { app, repo, pey, reloj };
}

async function comercio(repo: FakeRepo, nombre = 'Frutas y verduras Don José', tel = '5512345678') {
  return repo.insertComercio({
    nombre_negocio: nombre,
    nombre_contacto: 'José',
    telefono: tel,
    pin_hash: 'hash',
    giro: null,
    modo_asistido: false,
    pey_bank_account_id: null,
  });
}

describe('POST /api/cobros (Pey CoDi QR de monto fijo)', () => {
  it('creates_cobro_and_calls_pey_with_fixed_amount', async () => {
    const { app, repo, pey } = montar();
    const c = await comercio(repo);

    const res = await request(app)
      .post('/api/cobros')
      .set('x-test-comercio', c.id)
      .send({ monto_centavos: 8500 });

    expect(res.status).toBe(201);
    expect(pey.qrs).toHaveLength(1);
    const input: PeyQrCreateInput = pey.qrs[0]!;
    expect(input.amount_centavos).toBe(8500);
    expect(input.concept).toBe('Frutas y verduras Don José');
    expect(input.concept.length).toBeLessThanOrEqual(40);
    expect(input.numRef).toMatch(/^[0-9]{1,7}$/);
    expect(input.expiration).toBe(600);
    expect(input.metadata).toEqual({ cobroId: res.body.id });

    const guardado = await repo.getCobro(res.body.id);
    expect(guardado?.pey_qr_id).toBeTruthy();
    expect(guardado?.qr_string).toBeTruthy();
    expect(guardado?.expira_en).toBeInstanceOf(Date);
  });

  it('rejects_non_positive_amount_without_calling_pey', async () => {
    const { app, repo, pey } = montar();
    const c = await comercio(repo);

    for (const monto of [0, -5, 85.5, '85', null]) {
      const res = await request(app)
        .post('/api/cobros')
        .set('x-test-comercio', c.id)
        .send({ monto_centavos: monto });
      expect(res.status).toBe(400);
    }
    expect(pey.qrs).toHaveLength(0);
  });

  it('maps_pey_error_to_502', async () => {
    class PeyCaido extends FakePeyClient {
      override async crearQr(): Promise<never> {
        throw new PeyError(503, 'Pey no disponible');
      }
    }
    const { app, repo } = montar({ pey: new PeyCaido() });
    const c = await comercio(repo);

    const res = await request(app)
      .post('/api/cobros')
      .set('x-test-comercio', c.id)
      .send({ monto_centavos: 8500 });

    expect(res.status).toBe(502);
    expect(res.body.error).toBe('pey_no_disponible');
  });

  it('requires_session', async () => {
    const { app } = montar();
    const res = await request(app).post('/api/cobros').send({ monto_centavos: 8500 });
    expect(res.status).toBe(401);
  });

  it('more_than_10_cobros_per_minute_returns_429', async () => {
    const { app, repo } = montar();
    const c = await comercio(repo);
    for (let i = 0; i < 10; i++) {
      const ok = await request(app).post('/api/cobros').set('x-test-comercio', c.id).send({ monto_centavos: 100 });
      expect(ok.status).toBe(201);
    }
    const res = await request(app).post('/api/cobros').set('x-test-comercio', c.id).send({ monto_centavos: 100 });
    expect(res.status).toBe(429);
  });
});

describe('GET /api/cobros/:id (estado efectivo al leer)', () => {
  it('get_cobro_reports_expired_after_expiration', async () => {
    const reloj = { t: Date.now() };
    const { app, repo } = montar({}, reloj);
    const c = await comercio(repo);
    const creado = await request(app).post('/api/cobros').set('x-test-comercio', c.id).send({ monto_centavos: 8500 });

    const antes = await request(app).get(`/api/cobros/${creado.body.id}`).set('x-test-comercio', c.id);
    expect(antes.status).toBe(200);
    expect(antes.body.estado).toBe('PENDIENTE');

    reloj.t += 600_000 + 1000;
    const despues = await request(app).get(`/api/cobros/${creado.body.id}`).set('x-test-comercio', c.id);
    expect(despues.body.estado).toBe('EXPIRADO');
  });

  it('other_comercio_cannot_read_cobro', async () => {
    const { app, repo } = montar();
    const dueno = await comercio(repo, 'Frutas y verduras Don José', '5512345678');
    const otro = await comercio(repo, 'Tortillería Doña Lupe', '5587654321');
    const creado = await request(app).post('/api/cobros').set('x-test-comercio', dueno.id).send({ monto_centavos: 8500 });

    const res = await request(app).get(`/api/cobros/${creado.body.id}`).set('x-test-comercio', otro.id);
    expect(res.status).toBe(404);
    expect(res.body.monto_centavos).toBeUndefined();
  });
});
