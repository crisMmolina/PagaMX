import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import type { PeyClient, Repo } from '../../contract/ports.js';
import { CrearCobroBody, EXPIRACION_DEFAULT_S, type Cobro } from '../../contract/types.js';
import { estadoEfectivo } from '../../contract/estado.js';
import { PeyError } from '../../pey/errors.js';

export interface CobrosDeps {
  repo: Repo;
  pey: PeyClient;
  /** Devuelve el comercioId de la sesión o null (PMX-005 lo implementa). */
  comercioDeSesion: (req: Request) => string | null;
  ahora?: () => Date;
}

const LIMITE_COBROS_POR_MINUTO = 10;
const CuerpoCobro = z.object({ monto_centavos: CrearCobroBody.shape.monto_centavos });

/** Vista del cobro para el cliente: sin llave de Pey, con el estado efectivo calculado al leer. */
function vista(c: Cobro, ahora: Date) {
  return {
    id: c.id,
    monto_centavos: c.monto_centavos,
    concepto: c.concepto,
    num_ref: c.num_ref,
    qr_string: c.qr_string,
    expira_en: c.expira_en.toISOString(),
    estado: estadoEfectivo(c, ahora),
    pagado_en: c.pagado_en ? c.pagado_en.toISOString() : null,
  };
}

export function createCobrosRouter(deps: CobrosDeps): Router {
  const { repo, pey, comercioDeSesion } = deps;
  const ahora = deps.ahora ?? (() => new Date());
  const router = Router();
  const recientes = new Map<string, number[]>(); // marcas de tiempo (ms) de cobros por comercio

  router.use((req: Request, res: Response, next) => {
    const comercioId = comercioDeSesion(req);
    if (!comercioId) return res.status(401).json({ error: 'sesion_requerida' });
    res.locals.comercioId = comercioId;
    next();
  });

  router.post('/', async (req: Request, res: Response) => {
    const comercioId = res.locals.comercioId as string;
    const parsed = CuerpoCobro.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'monto_invalido' });

    const t = ahora();
    const ventana = (recientes.get(comercioId) ?? []).filter((m) => t.getTime() - m < 60_000);
    if (ventana.length >= LIMITE_COBROS_POR_MINUTO) {
      recientes.set(comercioId, ventana);
      return res.status(429).json({ error: 'demasiados_cobros' });
    }
    recientes.set(comercioId, [...ventana, t.getTime()]);

    const comercio = await repo.getComercio(comercioId);
    if (!comercio) return res.status(401).json({ error: 'sesion_requerida' });

    const expiration = EXPIRACION_DEFAULT_S;
    const numRef = String(1 + Math.floor(Math.random() * 9_999_999)); // 1–7 dígitos
    const concepto = comercio.nombre_negocio.slice(0, 40);
    const cobro = await repo.insertCobro({
      comercio_id: comercioId,
      monto_centavos: parsed.data.monto_centavos,
      concepto,
      num_ref: numRef,
      pey_qr_id: null,
      qr_string: null,
      expiration_s: expiration,
      expira_en: new Date(t.getTime() + expiration * 1000),
    });

    try {
      const qr = await pey.crearQr({
        amount_centavos: cobro.monto_centavos,
        concept: concepto,
        numRef,
        expiration,
        metadata: { cobroId: cobro.id },
        bankAccountId: comercio.pey_bank_account_id ?? undefined,
      });
      const guardado = await repo.actualizarCobro(cobro.id, { pey_qr_id: qr.id, qr_string: qr.qrString });
      return res.status(201).json(vista(guardado, ahora()));
    } catch (err) {
      // Sin QR no hay cobro: se marca RECHAZADO para que no quede PENDIENTE huérfano.
      await repo.actualizarCobro(cobro.id, { estado: 'RECHAZADO' }).catch(() => undefined);
      const detalle = err instanceof PeyError ? `Pey ${err.status}` : 'Pey no respondió';
      return res.status(502).json({
        error: 'pey_no_disponible',
        mensaje: `No se pudo generar el QR de CoDi (${detalle}). Intenta de nuevo.`,
      });
    }
  });

  router.get('/:id', async (req: Request, res: Response) => {
    const comercioId = res.locals.comercioId as string;
    const cobro = await repo.getCobro(String(req.params.id));
    if (!cobro || cobro.comercio_id !== comercioId) return res.status(404).json({ error: 'no_encontrado' });
    return res.json(vista(cobro, ahora()));
  });

  return router;
}

// Stub previo: app.ts lo monta hasta que PMX-005 componga createCobrosRouter.
export const router = Router();
