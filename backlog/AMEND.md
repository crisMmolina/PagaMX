# Amended tasks (uak plan --amend)

Append-only; the last section of an ID replaces its section in the backlog. Why: Paths can grow before review.

## PMX-001 · Esqueleto que arranca y se despliega

- **Type:** setup
- **Priority:** P0
- **Estimate:** 45 min
- **Rubric / Spec:** C3 · IDEA.md §5
- **Depends on:** None
- **Paths:** package.json, package-lock.json, tsconfig.base.json, vitest.config.ts, .env.example, server/package.json, server/tsconfig.json, server/src/index.ts, server/src/app.ts, server/src/features/auth/router.ts, server/src/features/cobros/router.ts, server/src/features/webhooks/router.ts, server/src/features/ventas/router.ts, server/src/health.test.ts, web/package.json, web/tsconfig.json, web/vite.config.ts, web/index.html, web/src/main.tsx, web/src/App.tsx, web/public/manifest.webmanifest, Dockerfile, render.yaml, .dockerignore, .github/workflows/, .uak/bin/smoke-project, .uak/bin/.smoke-project.provenance
- **Freeze-Allowed:** no
- **Acceptance:** npm workspaces `server` y `web`; todas las dependencias previsibles instaladas de una vez: express, zod, pg, bcryptjs, cookie-session, standardwebhooks, express-rate-limit (server); react, react-dom, react-router-dom, qrcode (web); typescript, tsx, vite, @vitejs/plugin-react, vitest, supertest, @types/* (dev), `server/src/app.ts` monta, en este orden, el router de webhooks con `express.raw({type: 'application/json'})` en `/api/webhooks`, luego `express.json()`, y los routers stub de `auth` (`/api/auth`, `/api/me`), `cobros` (`/api/cobros`) y `ventas` (`/api/ventas`); cada stub exporta un `Router` vacío que su tarea llena, `GET /api/health` → 200 `{ok:true}`; en producción el servidor sirve `web/dist` y hace fallback a `index.html`, `web/src/main.tsx` importa `./App` (lo escribe PMX-004) y registra el manifest PWA, `bash .uak/bin/uak deploy --write` genera Dockerfile + render.yaml; `.env.example` lista las 4 variables sin valores, CI corre `npm ci && npm run typecheck && npm test && npm run build`; `uak init-smoke` deja un smoke que arranca la app y pide `/api/health`, `bash .uak/bin/smoke` exits 0
- **Tests:** health_returns_ok, unknown_api_route_returns_404_json
- **Verify:** `npm ci && npm run typecheck && npx vitest run server/src/health.test.ts && npm run build`
- **Next step:** `npm init -y` con `workspaces: ["server","web"]`, luego `npm create vite@latest web -- --template react-ts` y ajustar.

## PMX-012 · Componer cobros, webhooks y ventas en server/src/app.ts (repo Pg + sesión) (follow-up of PMX-001)

- **Type:** follow-up
- **Priority:** P1
- **Depends on:** PMX-001
- **Follow-up of:** PMX-001
- **Paths:** server/src/app.ts, server/src/index.ts, server/src/health.test.ts
- **Freeze-Allowed:** no
- **Acceptance:** Componer cobros, webhooks y ventas en server/src/app.ts (repo Pg + sesión)
- **Verify:** `npm ci && npm run typecheck && npx vitest run server/src/health.test.ts && npm run build`
