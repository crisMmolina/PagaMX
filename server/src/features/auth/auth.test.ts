// PMX-005 · Registro, login con PIN e Inicio. Los tests usan FakeRepo (Fake, no mock) y supertest
// contra el router montado como en server/src/app.ts (/api/auth y /api/me).
import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { FakeRepo } from '../../fakes/fake-repo.js';
import { createAuthRouter } from './router.js';

function appCon(repo: FakeRepo) {
  const app = express();
  app.use(express.json());
  const router = createAuthRouter(repo);
  app.use('/api/auth', router);
  app.use('/api/me', router);
  return app;
}

const registro = {
  nombre_negocio: 'Frutas y verduras Don José',
  nombre_contacto: 'Don José',
  telefono: '5512345678',
  pin: '1234',
};

describe('PMX-005 auth (IDEA §4 paso 1)', () => {
  it('registers_comercio_and_stores_hashed_pin', async () => {
    const repo = new FakeRepo();
    const res = await request(appCon(repo)).post('/api/auth/registro').send(registro);

    expect(res.status).toBe(201);
    expect(res.body.comercio.nombre_negocio).toBe(registro.nombre_negocio);
    expect(res.body.comercio.nombre_contacto).toBe(registro.nombre_contacto);
    expect(res.body.comercio.modo_asistido).toBe(true);
    expect(res.body.comercio).not.toHaveProperty('pin_hash');

    const guardado = await repo.getComercioPorTelefono(registro.telefono);
    expect(guardado).not.toBeNull();
    expect(guardado?.pin_hash).toMatch(/^\$2[aby]\$/);
    expect(guardado?.pin_hash).not.toContain(registro.pin);
    expect(await bcrypt.compare(registro.pin, guardado?.pin_hash ?? '')).toBe(true);
  });

  it('login_with_wrong_pin_returns_401', async () => {
    const repo = new FakeRepo();
    const app = appCon(repo);
    await request(app).post('/api/auth/registro').send(registro);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ telefono: registro.telefono, pin: '9999' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('pin_incorrecto');
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('sixth_failed_login_is_rate_limited', async () => {
    const repo = new FakeRepo();
    const app = appCon(repo);
    await request(app).post('/api/auth/registro').send(registro);

    for (let intento = 1; intento <= 5; intento += 1) {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ telefono: registro.telefono, pin: '9999' });
      expect(res.status, `intento ${intento}`).toBe(401);
    }

    const sexto = await request(app)
      .post('/api/auth/login')
      .send({ telefono: registro.telefono, pin: registro.pin });

    expect(sexto.status).toBe(429);
    expect(sexto.body.error).toBe('demasiados_intentos');

    // El límite es por teléfono: otro comercio entra sin estorbo.
    await request(app).post('/api/auth/registro').send({ ...registro, telefono: '5599887766' });
    const otro = await request(app)
      .post('/api/auth/login')
      .send({ telefono: '5599887766', pin: registro.pin });
    expect(otro.status).toBe(200);
  });

  it('me_without_session_returns_401', async () => {
    const res = await request(appCon(new FakeRepo())).get('/api/me');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('no_session');
  });

  it('login_then_me_returns_comercio_and_logout_closes_session', async () => {
    const repo = new FakeRepo();
    const app = appCon(repo);
    await request(app).post('/api/auth/registro').send(registro);

    const agente = request.agent(app);
    const login = await agente.post('/api/auth/login').send({ telefono: registro.telefono, pin: registro.pin });
    expect(login.status).toBe(200);
    expect(login.body.comercio.nombre_contacto).toBe(registro.nombre_contacto);

    const yo = await agente.get('/api/me');
    expect(yo.status).toBe(200);
    expect(yo.body.comercio.telefono).toBe(registro.telefono);

    await agente.post('/api/auth/logout');
    const despues = await agente.get('/api/me');
    expect(despues.status).toBe(401);
  });

  it('registro_rejects_a_pin_that_is_not_4_to_6_digits', async () => {
    const repo = new FakeRepo();
    const app = appCon(repo);

    for (const pin of ['12', '1234567', '12a4']) {
      const res = await request(app).post('/api/auth/registro').send({ ...registro, pin });
      expect(res.status, `pin ${pin}`).toBe(400);
      expect(res.body.error).toBe('datos_invalidos');
    }
    expect(await repo.getComercioPorTelefono(registro.telefono)).toBeNull();
  });

  it('registro_con_telefono_repetido_returns_409', async () => {
    const app = appCon(new FakeRepo());
    await request(app).post('/api/auth/registro').send(registro);
    const res = await request(app).post('/api/auth/registro').send(registro);
    expect(res.status).toBe(409);
    expect(res.body.error).toBe('telefono_ya_registrado');
  });
});
