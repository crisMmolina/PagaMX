import request from 'supertest';
import { Webhook } from 'standardwebhooks';
import { describe, it, expect } from 'vitest';
import { createApp } from './app.js';
import { FakePeyClient } from './fakes/fake-pey-client.js';
import { FakeRepo } from './fakes/fake-repo.js';

const TEST_WEBHOOK_SECRET = 'whsec_' + Buffer.from('test-secret-for-pmx-012-unit-test').toString('base64');

describe('server skeleton', () => {
  it('health_returns_ok', async () => {
    const res = await request(createApp()).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  it('unknown_api_route_returns_404_json', async () => {
    const res = await request(createApp()).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toMatch(/application\/json/);
  });

  it('composed_app_requires_session_for_cobros_and_creates_qr_with_cookie', async () => {
    const app = createApp({ repo: new FakeRepo(), pey: new FakePeyClient(), webhookSecret: TEST_WEBHOOK_SECRET });

    const unauth = await request(app).post('/api/cobros').send({ monto_centavos: 8500 });
    expect(unauth.status).toBe(401);

    const login = await request(app).post('/api/auth/demo').send({});
    expect(login.status).toBe(200);
    const cookies = login.headers['set-cookie'];
    expect(cookies).toBeTruthy();

    const creado = await request(app).post('/api/cobros').set('Cookie', cookies).send({ monto_centavos: 8500 });
    expect(creado.status).toBe(201);
    expect(creado.body.monto_centavos).toBe(8500);
    expect(creado.body.qr_string).toBeTruthy();
  });

  it('composed_app_mounts_webhook_with_raw_body_and_marks_cobro_paid', async () => {
    const repo = new FakeRepo();
    const app = createApp({ repo, pey: new FakePeyClient(), webhookSecret: TEST_WEBHOOK_SECRET });

    const badSig = await request(app).post('/api/webhooks/pey').send({ type: 'codi.qr.payment_received' });
    expect(badSig.status).toBe(401);

    const login = await request(app).post('/api/auth/demo').send({});
    expect(login.status).toBe(200);
    const cookies = login.headers['set-cookie'];

    const creado = await request(app).post('/api/cobros').set('Cookie', cookies).send({ monto_centavos: 8500 });
    expect(creado.status).toBe(201);
    const cobro = await repo.getCobro(creado.body.id as string);
    expect(cobro?.pey_qr_id).toBeTruthy();

    const now = new Date();
    const msgId = `msg_${cobro!.id}`;
    const rawBody = JSON.stringify({
      type: 'codi.qr.payment_received',
      transactionId: '01TXPMX0120000000000000001',
      codiQrId: cobro!.pey_qr_id,
      amount: 85,
      numRef: cobro!.num_ref,
      concept: cobro!.concepto,
      datePaid: Math.floor(now.getTime() / 1000),
    });
    const signature = new Webhook(TEST_WEBHOOK_SECRET).sign(msgId, now, rawBody);

    const wh = await request(app)
      .post('/api/webhooks/pey')
      .set('Content-Type', 'application/json')
      .set('webhook-id', msgId)
      .set('webhook-timestamp', String(Math.floor(now.getTime() / 1000)))
      .set('webhook-signature', signature)
      .send(rawBody);
    expect(wh.status).toBe(200);
    expect(wh.body).toEqual({ ok: true });

    const consultado = await request(app).get(`/api/cobros/${cobro!.id}`).set('Cookie', cookies);
    expect(consultado.status).toBe(200);
    expect(consultado.body.estado).toBe('PAGADO');
  });
});
