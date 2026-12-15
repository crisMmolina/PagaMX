import { describe, it, expect } from 'vitest';
import { textoPagoRecibido, elegirVoz, anunciarPagoRecibido, type VozVoice } from './voz.js';

describe('voz de confirmación (plantilla fija, es-MX)', () => {
  it('speech_text_says_pesos_and_centavos', () => {
    expect(textoPagoRecibido(8500)).toBe('Has recibido un pago de 85 pesos. La operación fue exitosa.');
    expect(textoPagoRecibido(8550)).toBe('Has recibido un pago de 85 pesos con 50 centavos. La operación fue exitosa.');
  });

  it('voice_prefers_es_MX_and_falls_back_to_any_es', () => {
    const voces: VozVoice[] = [
      { lang: 'en-US', name: 'Samantha' },
      { lang: 'es-ES', name: 'Monica' },
    ];
    expect(elegirVoz(voces)?.lang).toBe('es-ES');
    expect(elegirVoz([...voces, { lang: 'es-MX', name: 'Paulina' }])?.lang).toBe('es-MX');
    expect(elegirVoz([{ lang: 'en-US', name: 'Samantha' }])).toBeUndefined();
  });

  it('announce_speaks_template_and_vibrates', () => {
    const hablados: Array<{ texto: string; lang: string }> = [];
    const vibraciones: number[][] = [];
    anunciarPagoRecibido(8500, {
      voces: [{ lang: 'es-MX', name: 'Paulina' }],
      hablar: (texto, _voz, lang) => hablados.push({ texto, lang }),
      vibrar: (p) => vibraciones.push(p),
    });
    expect(hablados).toEqual([{ texto: 'Has recibido un pago de 85 pesos. La operación fue exitosa.', lang: 'es-MX' }]);
    expect(vibraciones).toHaveLength(1);
  });
});
