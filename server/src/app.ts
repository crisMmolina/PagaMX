import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { router as authRouter } from './features/auth/router.js';
import { router as cobrosRouter } from './features/cobros/router.js';
import { router as webhooksRouter } from './features/webhooks/router.js';
import { router as ventasRouter } from './features/ventas/router.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const webDist = path.resolve(here, '../../web/dist');

export function createApp(): express.Express {
  const app = express();

  // Order matters: webhooks need the raw body for signature checks.
  app.use('/api/webhooks', express.raw({ type: 'application/json' }), webhooksRouter);
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/me', authRouter);
  app.use('/api/cobros', cobrosRouter);
  app.use('/api/ventas', ventasRouter);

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
