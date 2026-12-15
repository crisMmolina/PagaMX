// PMX-005 · Registro, login con PIN e Inicio del comerciante (IDEA §4 paso 1).
// Montado dos veces en server/src/app.ts: /api/auth (registro, login, logout) y /api/me.
import { Router, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import type { Comercio } from '../../contract/types.js';
import type { Repo } from '../../contract/ports.js';
import { DuplicateKeyError } from '../../contract/errors.js';
import { DEMO_NEGOCIO, DEMO_TELEFONO } from '../../db/seed-demo.js';
import { IntentosDeLogin } from './intentos.js';
import { compararConDescarte, hashPin, verificarPin } from './pin.js';
import { repoPorDefecto } from './repo.js';
import { comercioDeLaSesion, sesion } from './session.js';

/** PIN de la cuenta demo. Se puede fijar con DEMO_PIN; el jurado lo lee en la entrega (PMX-011). */
export const DEMO_PIN = process.env.DEMO_PIN ?? '1234';

const TELEFONO = /^\d{10}$/;
const PIN = /^\d{4,6}$/;

const registroSchema = z.object({
  nombre_negocio: z.string().trim().min(2).max(80),
  nombre_contacto: z.string().trim().min(2).max(80),
  telefono: z.string().trim().regex(TELEFONO),
  pin: z.string().regex(PIN),
  giro: z.string().trim().max(60).optional(),
});

const loginSchema = z.object({
  telefono: z.string().trim().regex(TELEFONO),
  pin: z.string().regex(PIN),
});

/** Lo que ve el cliente: nunca pin_hash ni la cuenta bancaria de Pey. */
function publico(c: Comercio) {
  return {
    id: c.id,
    nombre_negocio: c.nombre_negocio,
    nombre_contacto: c.nombre_contacto,
    telefono: c.telefono,
    giro: c.giro,
    modo_asistido: c.modo_asistido,
  };
}

function datosInvalidos(res: Response, campos: string[]): void {
  res.status(400).json({ error: 'datos_invalidos', campos });
}

export function createAuthRouter(repo: Repo | (() => Repo)): Router {
  const obtenerRepo: () => Repo = typeof repo === 'function' ? repo : () => repo;
  const intentos = new IntentosDeLogin();
  const router = Router();

  // La cookie de sesión es la misma que montan los demás routers (features/auth/session.ts).
  router.use(sesion);

  const conSesion = async (req: Request, res: Response): Promise<void> => {
    const comercioId = comercioDeLaSesion(req);
    if (!comercioId) {
      res.status(401).json({ error: 'no_session' });
      return;
    }
    const comercio = await obtenerRepo().getComercio(comercioId);
    if (!comercio) {
      req.session = null;
      res.status(401).json({ error: 'no_session' });
      return;
    }
    res.json({ comercio: publico(comercio) });
  };

  router.post('/registro', async (req, res) => {
    const datos = registroSchema.safeParse(req.body ?? {});
    if (!datos.success) {
      datosInvalidos(res, datos.error.issues.map((i) => String(i.path[0] ?? '')));
      return;
    }
    const { nombre_negocio, nombre_contacto, telefono, pin, giro } = datos.data;
    try {
      const comercio = await obtenerRepo().insertComercio({
        nombre_negocio,
        nombre_contacto,
        telefono,
        pin_hash: await hashPin(pin),
        giro: giro ?? null,
        modo_asistido: true,
        pey_bank_account_id: null,
      });
      req.session = { comercioId: comercio.id };
      res.status(201).json({ comercio: publico(comercio) });
    } catch (err) {
      if (err instanceof DuplicateKeyError) {
        res.status(409).json({ error: 'telefono_ya_registrado' });
        return;
      }
      throw err;
    }
  });

  router.post('/login', async (req, res) => {
    const datos = loginSchema.safeParse(req.body ?? {});
    if (!datos.success) {
      datosInvalidos(res, datos.error.issues.map((i) => String(i.path[0] ?? '')));
      return;
    }
    const { telefono, pin } = datos.data;

    if (intentos.bloqueado(telefono)) {
      res.status(429).json({ error: 'demasiados_intentos', espera_segundos: intentos.esperaSegundos(telefono) });
      return;
    }

    const comercio = await obtenerRepo().getComercioPorTelefono(telefono);
    const coincide = comercio ? await verificarPin(pin, comercio.pin_hash) : await compararConDescarte(pin);
    if (!comercio || !coincide) {
      intentos.registrarFallo(telefono);
      res.status(401).json({ error: 'pin_incorrecto' });
      return;
    }

    intentos.limpiar(telefono);
    req.session = { comercioId: comercio.id };
    res.json({ comercio: publico(comercio) });
  });

  // La cuenta demo de la entrega: «Frutas y verduras Don José». El seed (PMX-002) la puede crear
  // antes; si no corrió, se crea aquí con el mismo teléfono y el PIN documentado, para que el
  // jurado nunca se quede fuera de la demo.
  router.post('/demo', async (req, res) => {
    const repo = obtenerRepo();
    let comercio = await repo.getComercioPorTelefono(DEMO_TELEFONO);
    if (!comercio) {
      try {
        comercio = await repo.insertComercio({
          nombre_negocio: DEMO_NEGOCIO,
          nombre_contacto: 'Don José',
          telefono: DEMO_TELEFONO,
          pin_hash: await hashPin(DEMO_PIN),
          giro: 'Frutas y verduras',
          modo_asistido: true,
          pey_bank_account_id: null,
        });
      } catch (err) {
        if (!(err instanceof DuplicateKeyError)) throw err;
        comercio = await repo.getComercioPorTelefono(DEMO_TELEFONO);
      }
    }
    if (!comercio) {
      res.status(503).json({ error: 'demo_no_disponible' });
      return;
    }
    req.session = { comercioId: comercio.id };
    res.json({ comercio: publico(comercio) });
  });

  router.post('/logout', (req, res) => {
    req.session = null;
    res.json({ ok: true });
  });

  // /api/me (montado en app.ts) y /api/auth/me (por comodidad del cliente).
  router.get('/', conSesion);
  router.get('/me', conSesion);

  return router;
}

/** El router que monta server/src/app.ts: repo real, perezoso. */
export const router = createAuthRouter(repoPorDefecto);

/**
 * Para los routers que exigen sesión (cobros, ventas): monta la cookie y responde 401 sin sesión;
 * con sesión deja el comercio en `res.locals.comercio`.
 */
export function requiereSesion(repo: Repo | (() => Repo)) {
  const obtenerRepo: () => Repo = typeof repo === 'function' ? repo : () => repo;
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const comercioId = comercioDeLaSesion(req);
    if (!comercioId) {
      res.status(401).json({ error: 'no_session' });
      return;
    }
    const comercio = await obtenerRepo().getComercio(comercioId);
    if (!comercio) {
      req.session = null;
      res.status(401).json({ error: 'no_session' });
      return;
    }
    res.locals.comercio = comercio;
    next();
  };
}
