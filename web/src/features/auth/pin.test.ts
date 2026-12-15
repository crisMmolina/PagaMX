// Helpers puros de la pantalla de PIN (sin DOM: corren en el entorno node de vitest).
import { describe, it, expect } from 'vitest';
import { mensajeDeError, normalizarTelefono, telefonoValido, validarPin } from './pin.js';

describe('PMX-005 pantalla de PIN', () => {
  it('pin_de_4_a_6_digitos_es_valido', () => {
    expect(validarPin('1234')).toBe(true);
    expect(validarPin('123456')).toBe(true);
  });

  it('pin_corto_largo_o_con_letras_no_es_valido', () => {
    expect(validarPin('123')).toBe(false);
    expect(validarPin('1234567')).toBe(false);
    expect(validarPin('12a4')).toBe(false);
    expect(validarPin('')).toBe(false);
  });

  it('normalizar_telefono_deja_10_digitos_sin_lada_del_pais', () => {
    expect(normalizarTelefono('55 1234 5678')).toBe('5512345678');
    expect(normalizarTelefono('+52 55 1234 5678')).toBe('5512345678');
    expect(telefonoValido('55 1234 5678')).toBe(true);
    expect(telefonoValido('551234')).toBe(false);
  });

  it('mensaje_de_error_explica_que_hacer', () => {
    expect(mensajeDeError(401)).toBe('Ese PIN no coincide. Intenta de nuevo.');
    expect(mensajeDeError(429)).toBe('Demasiados intentos. Espera 15 minutos y vuelve a probar.');
    expect(mensajeDeError(0)).toBe('No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.');
  });
});
