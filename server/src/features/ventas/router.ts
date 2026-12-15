// /api/ventas: venta en efectivo (idempotente por client_uuid) y resumen del día (America/Mexico_City).
import { Router, type RequestHandler, type Response } from 'express';
import type { Repo } from '../../contract/ports.js';
import { DuplicateKeyError } from '../../contract/errors.js';
import { VentaEfectivoBody } from '../../contract/types.js';
import { diaMexico } from '../../contract/money.js';
import { estadoEfectivo } from '../../contract/estado.js';
import type { Venta } from '../../contract/types.js';

export interface VentasDeps {
  repo: Repo;
  /** Reloj inyectable; por defecto la hora real. */
  ahora?: () => Date;
  /** Pone res.locals.comercio = { id, ... } desde la sesión (requiereSesion de PMX-005). */
  requireComercio: RequestHandler;
}

const FECHA = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

function comercioDeSesion(res: Response): string {
  return (res.locals.comercio as { id: string }).id;
}

function ventaJson(v: Venta) {
  return {
    id: v.id,
    metodo: v.metodo,
    monto_centavos: v.monto_centavos,
    cobro_id: v.cobro_id,
    registrada_en: v.registrada_en,
    origen: v.origen,
  };
}

export function createVentasRouter(deps: VentasDeps): Router {
  const { repo, requireComercio } = deps;
  const ahora = deps.ahora ?? (() => new Date());
  const r = Router();
  r.use(requireComercio);

  r.post('/efectivo', async (req, res, next) => {
    const body = VentaEfectivoBody.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: 'invalid_body' });
      return;
    }
    const comercioId = comercioDeSesion(res);
    try {
      const venta = await repo.insertVenta({
        comercio_id: comercioId,
        metodo: 'EFECTIVO',
        monto_centavos: body.data.monto_centavos,
        cobro_id: null,
        transaction_id: null,
        client_uuid: body.data.client_uuid,
        origen: 'app',
        registrada_en: ahora(),
      });
      res.status(201).json(ventaJson(venta));
    } catch (err) {
      // Reenvío del mismo client_uuid (p. ej. sincronización offline): no crea otra venta.
      if (err instanceof DuplicateKeyError) {
        res.status(200).json({ duplicado: true });
        return;
      }
      next(err);
    }
  });

  r.get('/', async (req, res, next) => {
    const hoy = diaMexico(ahora());
    const dia = typeof req.query.dia === 'string' ? req.query.dia : 'hoy';
    const fecha = dia === 'hoy' ? hoy : dia;
    if (!FECHA.test(fecha)) {
      res.status(400).json({ error: 'invalid_dia' });
      return;
    }
    try {
      const comercioId = comercioDeSesion(res);
      const resumen = await repo.resumenDia(comercioId, fecha);
      const ventas = await repo.listVentas(comercioId, fecha);
      const cobroIds = [...new Set(ventas.map((v) => v.cobro_id).filter((id): id is string => id !== null))];
      const estados = new Map<string, string>();
      for (const id of cobroIds) {
        const cobro = await repo.getCobro(id);
        if (cobro) estados.set(id, estadoEfectivo(cobro, ahora()));
      }
      res.json({
        resumen,
        historial: ventas.map((v) => ({
          ...ventaJson(v),
          cobro_estado: v.cobro_id ? (estados.get(v.cobro_id) ?? null) : null,
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  return r;
}

// Montaje en app.ts (que sigue siendo de PMX-001): `router` ya existe y responde 503 hasta que el punto de
// composición llama a montarVentas({ repo, requireComercio }) con el PgRepo y el middleware de sesión real.
let implementacion: Router | null = null;

export function montarVentas(deps: VentasDeps): void {
  implementacion = createVentasRouter(deps);
}

export const router = Router();
router.use((req, res, next) => {
  if (!implementacion) {
    res.status(503).json({ error: 'ventas_no_configurado' });
    return;
  }
  implementacion(req, res, next);
});
