import { describe, it, expect } from 'vitest';
import { estadoEfectivo } from './estado.js';
import type { Cobro } from './types.js';

const creado = new Date('2026-12-14T18:00:00-06:00');
const cobro: Cobro = {
  id: 'cobro-1',
  comercio_id: 'c1',
  monto_centavos: 8500,
  concepto: 'Frutas y verduras Don José',
  num_ref: '1234567',
  pey_qr_id: '35a13c183a',
  qr_string: '{"TYP":1}',
  expiration_s: 360,
  expira_en: new Date(creado.getTime() + 360_000),
  estado: 'PENDIENTE',
  creado_en: creado,
  pagado_en: null,
};

describe('estadoEfectivo (expiración al leer, sin cron)', () => {
  it('cobro_without_payment_is_expired_after_expiration', () => {
    const justBefore = new Date(creado.getTime() + 359_000);
    const atExpiry = new Date(creado.getTime() + 360_000);
    expect(estadoEfectivo(cobro, justBefore)).toBe('PENDIENTE');
    expect(estadoEfectivo(cobro, atExpiry)).toBe('EXPIRADO');
  });
});
