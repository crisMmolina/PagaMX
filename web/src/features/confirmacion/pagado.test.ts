import { describe, it, expect } from 'vitest';
import { formatoPago } from './pagado';

describe('pantalla Pagado', () => {
  it('amount_shows_pesos_with_two_decimals', () => {
    expect(formatoPago(8500)).toBe('$85.00');
    expect(formatoPago(15050)).toBe('$150.50');
  });
});
