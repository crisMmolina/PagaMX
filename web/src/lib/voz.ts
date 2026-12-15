// Voz de confirmación: plantilla fija (nunca texto generado). es-MX con fallback a cualquier es-*.
export interface VozVoice { lang: string; name: string }

export function textoPagoRecibido(centavos: number): string {
  const pesos = Math.floor(centavos / 100);
  const resto = centavos % 100;
  const monto = resto === 0
    ? `${pesos} pesos`
    : `${pesos} pesos con ${resto} centavos`;
  return `Has recibido un pago de ${monto}. La operación fue exitosa.`;
}

export function elegirVoz(voces: readonly VozVoice[]): VozVoice | undefined {
  return voces.find((v) => v.lang === 'es-MX') ?? voces.find((v) => v.lang.startsWith('es-'));
}

export interface VozDeps {
  voces: readonly VozVoice[];
  hablar: (texto: string, voz: VozVoice | undefined, lang: string) => void;
  vibrar: (patron: number[]) => void;
}

export function anunciarPagoRecibido(centavos: number, deps: VozDeps): void {
  deps.hablar(textoPagoRecibido(centavos), elegirVoz(deps.voces), 'es-MX');
  deps.vibrar([200, 100, 200]);
}
