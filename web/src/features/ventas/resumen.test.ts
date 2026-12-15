import { describe, it, expect } from 'vitest';
import { estadoChip, etiquetaOrigen, formatMXN } from './resumen.js';

describe('resumen de ventas (web)', () => {
  it('formats_centavos_as_mxn_with_two_decimals', () => {
    expect(formatMXN(257500)).toMatch(/2,575\.00/);
    expect(formatMXN(0)).toMatch(/0\.00/);
  });

  it('maps_cobro_estado_to_chip_and_marks_demo_data', () => {
    expect(estadoChip('EXPIRADO')).toBe('expirado');
    expect(estadoChip(null)).toBeNull();
    expect(etiquetaOrigen('demo_data')).toBe('Datos de ejemplo');
    expect(etiquetaOrigen('app')).toBeNull();
  });
});
