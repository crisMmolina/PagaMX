import { describe, it, expect } from 'vitest';
import { FakeRepo } from '../fakes/fake-repo.js';
import { seedDemo, DEMO_TELEFONO } from './seed-demo.js';

describe('seed demo (IDEA §6 demo_data)', () => {
  it('seed_demo_day_is_32_sales_2450_pesos_60_40_and_marked_demo_data', async () => {
    const repo = new FakeRepo();
    const { comercioId, creado } = await seedDemo(repo, { fecha: '2026-12-14', pinHash: 'hash-test' });
    expect(creado).toBe(true);
    const r = await repo.resumenDia(comercioId, '2026-12-14');
    expect(r.num_ventas).toBe(32);
    expect(r.num_digitales).toBe(13);
    expect(r.total).toBe(245000);
    expect(r.efectivo).toBe(147000);
    expect(r.codi).toBe(98000);
    expect(r.pct_efectivo).toBe(60);
    expect(r.pct_codi).toBe(40);
    const ventas = await repo.listVentas(comercioId, '2026-12-14');
    expect(ventas.every((v) => v.origen === 'demo_data')).toBe(true);
  });

  it('seed_demo_is_idempotent', async () => {
    const repo = new FakeRepo();
    const opts = { fecha: '2026-12-14', pinHash: 'hash-test' };
    await seedDemo(repo, opts);
    const again = await seedDemo(repo, opts);
    expect(again.creado).toBe(false);
    expect((await repo.listVentas((await repo.getComercioPorTelefono(DEMO_TELEFONO))!.id, '2026-12-14')).length).toBe(32);
  });

  it('seed_demo_reuses_comercio_and_seeds_a_new_day', async () => {
    const repo = new FakeRepo();
    const a = await seedDemo(repo, { fecha: '2026-12-14', pinHash: 'hash-test' });
    const b = await seedDemo(repo, { fecha: '2026-12-15', pinHash: 'hash-test' });
    expect(b.creado).toBe(true);
    expect(b.comercioId).toBe(a.comercioId);
  });
});
