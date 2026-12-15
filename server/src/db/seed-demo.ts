// Día de ejemplo (IDEA.md §6 · demo_data): 32 ventas, $2,450.00, efectivo 60 % / CoDi 40 %, 13 digitales.
// Todas con origen = 'demo_data' y etiquetadas «Datos de ejemplo» en la UI. Idempotente: no duplica.
import { randomUUID } from 'node:crypto';
import type { Repo } from '../contract/ports.js';
import type { NuevaVenta } from '../contract/types.js';

export const DEMO_TELEFONO = '5500000000';
export const DEMO_NEGOCIO = 'Frutas y verduras Don José';

// 19 efectivo = 14×$75.00 + 5×$84.00 = $1,470.00 ; 13 CoDi = 12×$75.00 + 1×$80.00 = $980.00
const EFECTIVO_CENTAVOS = [...Array(14).fill(7500), ...Array(5).fill(8400)];
const CODI_CENTAVOS = [...Array(12).fill(7500), 8000];

export async function seedDemo(repo: Repo, fecha: string): Promise<{ creado: boolean; comercioId: string }> {
  const existente = await repo.getComercioPorTelefono(DEMO_TELEFONO);
  if (existente) {
    return { creado: false, comercioId: existente.id };
  }
  const comercio = await repo.insertComercio({
    nombre_negocio: DEMO_NEGOCIO,
    nombre_contacto: 'Don José',
    telefono: DEMO_TELEFONO,
    // PIN aleatorio que nadie conoce: la cuenta demo no se puede usar para iniciar sesión.
    pin_hash: `disabled:${randomUUID()}`,
    giro: 'Frutas y verduras',
    modo_asistido: true,
    pey_bank_account_id: null,
  });

  const ventas: Omit<NuevaVenta, 'comercio_id' | 'client_uuid'>[] = [
    ...EFECTIVO_CENTAVOS.map((monto) => ({ metodo: 'EFECTIVO' as const, monto_centavos: monto })),
    ...CODI_CENTAVOS.map((monto) => ({ metodo: 'CODI' as const, monto_centavos: monto })),
  ].map((v, i) => ({
    ...v,
    cobro_id: null,
    transaction_id: null,
    origen: 'demo_data' as const,
    // Mediodía en CDMX (UTC-6 sin horario de verano desde 2022).
    registrada_en: new Date(`${fecha}T${String(9 + (i % 9)).padStart(2, '0')}:00:00-06:00`),
  }));

  for (const v of ventas) {
    await repo.insertVenta({ ...v, comercio_id: comercio.id, client_uuid: randomUUID() });
  }
  return { creado: true, comercioId: comercio.id };
}
