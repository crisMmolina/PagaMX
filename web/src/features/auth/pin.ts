// Helpers puros de la pantalla de PIN: validaciones y mensajes en un solo lugar (sin DOM).
export function validarPin(pin: string): boolean {
  return /^\d{4,6}$/.test(pin);
}

/** Deja 10 dígitos: «+52 55 1234 5678» y «55 1234 5678» son el mismo teléfono. */
export function normalizarTelefono(telefono: string): string {
  const digitos = telefono.replace(/\D/g, '');
  return digitos.length === 12 && digitos.startsWith('52') ? digitos.slice(2) : digitos;
}

export function telefonoValido(telefono: string): boolean {
  return /^\d{10}$/.test(normalizarTelefono(telefono));
}

export function mensajeDeError(status: number): string {
  switch (status) {
    case 401:
      return 'Ese PIN no coincide. Intenta de nuevo.';
    case 429:
      return 'Demasiados intentos. Espera 15 minutos y vuelve a probar.';
    case 409:
      return 'Ese teléfono ya tiene cuenta. Entra con tu PIN.';
    case 400:
      return 'Revisa los datos: el PIN es de 4 a 6 números y el teléfono es de 10.';
    default:
      return 'No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.';
  }
}
