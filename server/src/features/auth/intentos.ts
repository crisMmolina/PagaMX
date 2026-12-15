// Límite de intentos fallidos POR TELÉFONO (PMX-005): 5 fallos en 15 min y el sexto intento es 429.
// En memoria, por proceso: el limitador de express-rate-limit cuenta por IP, y aquí lo que importa
// es que nadie pruebe PINs contra el teléfono de otra persona desde varias IPs.
export const MAX_FALLOS = 5;
export const VENTANA_MS = 15 * 60 * 1000;

export class IntentosDeLogin {
  private fallos = new Map<string, number[]>();

  constructor(private readonly ahora: () => number = () => Date.now()) {}

  private vigentes(telefono: string, t: number): number[] {
    return (this.fallos.get(telefono) ?? []).filter((marca) => t - marca < VENTANA_MS);
  }

  bloqueado(telefono: string): boolean {
    return this.vigentes(telefono, this.ahora()).length >= MAX_FALLOS;
  }

  registrarFallo(telefono: string): void {
    const t = this.ahora();
    this.fallos.set(telefono, [...this.vigentes(telefono, t), t]);
  }

  limpiar(telefono: string): void {
    this.fallos.delete(telefono);
  }

  /** Segundos que faltan para que la ventana del fallo más viejo deje de contar. */
  esperaSegundos(telefono: string): number {
    const t = this.ahora();
    const vigentes = this.vigentes(telefono, t);
    if (vigentes.length < MAX_FALLOS) return 0;
    const masViejo = Math.min(...vigentes);
    return Math.max(0, Math.ceil((VENTANA_MS - (t - masViejo)) / 1000));
  }
}
