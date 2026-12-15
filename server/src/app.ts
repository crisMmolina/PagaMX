import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PeyClient, Repo } from './contract/ports.js';
import { createAuthRouter, requiereSesion } from './features/auth/router.js';
import { repoPorDefecto } from './features/auth/repo.js';
import { comercioDeLaSesion, sesion } from './features/auth/session.js';
import { createCobrosRouter } from './features/cobros/router.js';
import { createWebhookRouter } from './features/webhooks/router.js';
import * as ventasMod from './features/ventas/router.js';
import { createPeyHttpClient } from './pey/pey-http-client.js';

export interface AppDeps {
  repo?: Repo;
  pey?: PeyClient;
  webhookSecret?: string;
}

interface VentasModule {
  router: express.Router;
  createVentasRouter?: (deps: { repo: Repo; requireComercio: express.RequestHandler }) => express.Router;
  montarVentas?: (deps: { repo: Repo; requireComercio: express.RequestHandler }) => void;
}

/** Retrasa la apertura del Pool de Postgres hasta la primera consulta real (permite /api/health y smoke sin DB). */
function lazyRepo(obtener: () => Repo): Repo {
  return new Proxy({} as Repo, {
    get(_target, prop, receiver) {
      const real = obtener();
      const value = Reflect.get(real, prop, receiver);
      return typeof value === 'function' ? value.bind(real) : value;
    },
  });
}

const here = path.dirname(fileURLToPath(import.meta.url));
const webDist = path.resolve(here, '../../web/dist');

export function createApp(deps?: AppDeps): express.Express {
  const app = express();
  const repo = deps?.repo ?? lazyRepo(repoPorDefecto);
  const pey = deps?.pey ?? createPeyHttpClient({ apiKey: process.env.PEY_API_KEY ?? '' });
  const webhookSecret = deps?.webhookSecret ?? process.env.PEY_WEBHOOK_SECRET ?? '';

  // Order matters: webhooks need the raw body for signature checks.
  app.use('/api/webhooks', express.raw({ type: 'application/json' }), createWebhookRouter({ repo, secret: webhookSecret }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use(sesion);

  const authRouter = createAuthRouter(repo);
  app.use('/api/auth', authRouter);
  app.use('/api/me', authRouter);
  app.use('/api/cobros', createCobrosRouter({ repo, pey, comercioDeSesion: (req) => comercioDeLaSesion(req) ?? null }));

  const ventas = ventasMod as VentasModule;
  const requireComercio = requiereSesion(repo);
  if (typeof ventas.createVentasRouter === 'function') {
    app.use('/api/ventas', ventas.createVentasRouter({ repo, requireComercio }));
  } else {
    if (typeof ventas.montarVentas === 'function') {
      ventas.montarVentas({ repo, requireComercio });
    }
    app.use('/api/ventas', ventas.router);
  }

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'not_found' });
  });

  if (fs.existsSync(webDist)) {
    app.use(express.static(webDist));
    app.use((req, res, next) => {
      if (req.method !== 'GET') return next();
      res.sendFile(path.join(webDist, 'index.html'));
    });
  }

  return app;
}
