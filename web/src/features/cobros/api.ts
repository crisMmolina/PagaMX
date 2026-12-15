// Cliente HTTP de cobros. Solo envía el monto; la llave de Pey vive en el servidor.
export type EstadoCobroApi = 'PENDIENTE' | 'PAGADO' | 'RECHAZADO' | 'EXPIRADO';

export interface CobroVista {
  id: string;
  monto_centavos: number;
  concepto: string;
  num_ref: string;
  qr_string: string | null;
  expira_en: string;
  estado: EstadoCobroApi;
  pagado_en: string | null;
}

export class ErrorCobro extends Error {}

async function leer(res: Response): Promise<CobroVista> {
  const cuerpo = (await res.json().catch(() => ({}))) as { mensaje?: string; error?: string };
  if (!res.ok) throw new ErrorCobro(cuerpo.mensaje ?? 'No se pudo completar el cobro. Intenta de nuevo.');
  return cuerpo as CobroVista;
}

export async function crearCobro(montoCentavos: number): Promise<CobroVista> {
  const res = await fetch('/api/cobros', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ monto_centavos: montoCentavos }),
  });
  return leer(res);
}

export async function getCobro(id: string): Promise<CobroVista> {
  const res = await fetch(`/api/cobros/${encodeURIComponent(id)}`, { credentials: 'same-origin' });
  return leer(res);
}
