import request from 'supertest';
import { describe, it, expect } from 'vitest';
import { createApp } from './app.js';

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
});
