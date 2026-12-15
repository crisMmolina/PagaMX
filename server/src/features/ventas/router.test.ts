import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { createVentasRouter } from './router.js';
import { FakeRepo } from '../../fakes/fake-repo.js';

const COMERCIO = 'c-don-jose';
const CLIENT_A = '11111111-1111-4111-8111-111111111111';
const CLIENT_B = '22222222-2222-4222-8222-222222222222';
const CLIENT_C = '33333333-3333-4333-8333-333333333333';

function appCon(repo: FakeRepo, ahora: Date) {
  const app = express();
  app.use(express.json());
  // Sesión simulada con la forma de PMX-005 (requiereSesion): res.locals.comercio.id.
  const requireComercio: express.RequestHandler = (_req, res, next) => {
    res.locals.comercio = { id: COMERCIO };
    next();
  };
  app.use('/api/ventas', createVentasRouter({ repo, ahora: () => ahora, requireComercio }));
  return app;
}

describe('ventas efectivo y resumen', () => {
  it('registers_cash_sale', async () => {
    const repo = new FakeRepo();
    const app = appCon(repo, new Date('2026-12-14T15:00:00-06:00'));
    const res = await request(app).post('/api/ventas/efectivo').send({ monto_centavos: 4000, client_uuid: CLIENT_A });
    expect(res.status).toBe(201);
    expect(res.body.metodo).toBe('EFECTIVO');
    expect(res.body.monto_centavos).toBe(4000);
    expect(res.body).not.toHaveProperty('comercio_id');
    const ventas = await repo.listVentas(COMERCIO, '2026-12-14');
    expect(ventas).toHaveLength(1);
    expect(ventas[0].origen).toBe('app');
  });

  it('same_client_uuid_creates_one_sale', async () => {
    const repo = new FakeRepo();
    const app = appCon(repo, new Date('2026-12-14T15:00:00-06:00'));
    await request(app).post('/api/ventas/efectivo').send({ monto_centavos: 4000, client_uuid: CLIENT_B });
    const retry = await request(app).post('/api/ventas/efectivo').send({ monto_centavos: 4000, client_uuid: CLIENT_B });
    expect(retry.status).toBe(200);
    expect(await repo.listVentas(COMERCIO, '2026-12-14')).toHaveLength(1);
  });

  it('summary_uses_mexico_city_day', async () => {
    const repo = new FakeRepo();
    // 23:30 del 14 en CDMX (05:30Z del 15) cuenta para el 14; 00:10 del 15 en CDMX no.
    await repo.insertVenta({ comercio_id: COMERCIO, metodo: 'EFECTIVO', monto_centavos: 1000, cobro_id: null, transaction_id: null, client_uuid: CLIENT_A, origen: 'app', registrada_en: new Date('2026-12-14T23:30:00-06:00') });
    await repo.insertVenta({ comercio_id: COMERCIO, metodo: 'EFECTIVO', monto_centavos: 9000, cobro_id: null, transaction_id: null, client_uuid: CLIENT_C, origen: 'app', registrada_en: new Date('2026-12-15T00:10:00-06:00') });
    const app = appCon(repo, new Date('2026-12-14T23:45:00-06:00'));
    const res = await request(app).get('/api/ventas?dia=hoy');
    expect(res.status).toBe(200);
    expect(res.body.resumen.fecha).toBe('2026-12-14');
    expect(res.body.resumen.total).toBe(1000);
    expect(res.body.historial).toHaveLength(1);
  });

  it('summary_percentages_round_to_one_decimal_and_add_to_100', async () => {
    const repo = new FakeRepo();
    const base = { comercio_id: COMERCIO, cobro_id: null, transaction_id: null, origen: 'app' as const, registrada_en: new Date('2026-12-14T12:00:00-06:00') };
    await repo.insertVenta({ ...base, metodo: 'EFECTIVO', monto_centavos: 1000, client_uuid: CLIENT_A });
    await repo.insertVenta({ ...base, metodo: 'CODI', monto_centavos: 2000, client_uuid: CLIENT_B });
    const app = appCon(repo, new Date('2026-12-14T13:00:00-06:00'));
    const res = await request(app).get('/api/ventas?dia=2026-12-14');
    expect(res.status).toBe(200);
    expect(res.body.resumen.pct_efectivo).toBe(33.3);
    expect(res.body.resumen.pct_codi).toBe(66.7);
    expect(Number((res.body.resumen.pct_efectivo + res.body.resumen.pct_codi).toFixed(1))).toBe(100);
  });
});
