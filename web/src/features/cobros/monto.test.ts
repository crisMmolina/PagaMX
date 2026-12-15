import { describe, it, expect } from 'vitest';
import { montoACentavos } from './monto';

describe('teclado de cobro → centavos enteros', () => {
  it('keypad_amount_to_centavos', () => {
    expect(montoACentavos('85')).toBe(8500);
    expect(montoACentavos('8.5')).toBe(850);
    expect(montoACentavos('85.25')).toBe(8525);
    expect(montoACentavos('0')).toBeNull();
    expect(montoACentavos('')).toBeNull();
    expect(montoACentavos('85.255')).toBeNull();
  });
});
