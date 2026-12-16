import { describe, it, expect } from 'vitest';
import { formatoMontoInicio, tarjetaResumenInicio } from './resumen';

describe('PMX-016 resumen en Inicio', () => {
  it('inicio_formats_zero_for_new_merchant', () => {
    expect(formatoMontoInicio(0)).toBe('$0.00');
    expect(tarjetaResumenInicio({ resumen: { total: 0 }, historial: [] })).toEqual({
      label: 'Cobrado hoy',
      amount: '$0.00',
    });
  });

  it('inicio_labels_demo_data_when_present', () => {
    expect(
      tarjetaResumenInicio({
        resumen: { total: 245000 },
        historial: [{ origen: 'demo_data' }],
      }),
    ).toEqual({
      label: 'Cobrado hoy · datos de ejemplo',
      amount: '$2,450.00',
    });
  });

  it('inicio_shows_real_total_without_demo_label', () => {
    expect(
      tarjetaResumenInicio({
        resumen: { total: 17900 },
        historial: [{ origen: 'app' }],
      }),
    ).toEqual({
      label: 'Cobrado hoy',
      amount: '$179.00',
    });
  });

  it('inicio_handles_missing_resumen_gracefully', () => {
    expect(tarjetaResumenInicio(null)).toEqual({
      label: 'Cobrado hoy',
      amount: '—',
    });
  });
});
