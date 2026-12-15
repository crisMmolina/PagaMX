import { Router } from 'express';
import { procesarPeyWebhook, type WebhookDeps } from './handler.js';

// POST /api/webhooks/pey. app.ts lo monta con express.raw ANTES de express.json, así req.body es un Buffer.
// Las dependencias (Repo, secreto) las inyecta el composition root con createWebhookRouter.
export function createWebhookRouter(deps: WebhookDeps): Router {
  const r = Router();
  r.post('/pey', async (req, res) => {
    const result = await procesarPeyWebhook(deps, {
      headers: req.headers as Record<string, string | undefined>,
      rawBody: req.body as Buffer,
    });
    res.status(result.status).json(result.body);
  });
  return r;
}

// Stub: app.ts sigue importando `router` hasta que el composition root llame createWebhookRouter.
export const router = Router();
