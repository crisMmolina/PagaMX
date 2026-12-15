// PIN del comerciante: se guarda SIEMPRE como hash bcrypt (IDEA §5: nunca en claro).
import bcrypt from 'bcryptjs';

const RONDAS = 10;

export async function hashPin(pin: string): Promise<string> {
  return bcrypt.hash(pin, RONDAS);
}

export async function verificarPin(pin: string, pinHash: string): Promise<boolean> {
  try {
    return await bcrypt.compare(pin, pinHash);
  } catch {
    return false;
  }
}

/**
 * Hash de descarte: cuando el teléfono no existe comparamos contra él igual,
 * para que el tiempo de respuesta no revele qué teléfonos están registrados.
 */
const HASH_DESCARTE = bcrypt.hashSync('0000', RONDAS);

export async function compararConDescarte(pin: string): Promise<false> {
  await bcrypt.compare(pin, HASH_DESCARTE);
  return false;
}
