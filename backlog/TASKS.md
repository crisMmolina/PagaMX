# Backlog published on claims (uak plan)

Append-only; added to .uak/TASKS.md from main. Why: adding tasks never waits for a PR.

## PMX-012 · Componer cobros, webhooks y ventas en server/src/app.ts (repo Pg + sesión) (follow-up of PMX-001)

- **Type:** follow-up
- **Priority:** P1
- **Depends on:** PMX-001
- **Follow-up of:** PMX-001
- **Paths:** package.json, package-lock.json, tsconfig.base.json, vitest.config.ts, .env.example, server/package.json, server/tsconfig.json, server/src/index.ts, server/src/app.ts, server/src/features/auth/router.ts, server/src/features/cobros/router.ts, server/src/features/webhooks/router.ts, server/src/features/ventas/router.ts, server/src/health.test.ts, web/package.json, web/tsconfig.json, web/vite.config.ts, web/index.html, web/src/main.tsx, web/src/App.tsx, web/public/manifest.webmanifest, Dockerfile, render.yaml, .dockerignore, .github/workflows/, .uak/bin/smoke-project, .uak/bin/.smoke-project.provenance
- **Freeze-Allowed:** no
- **Acceptance:**
  - Componer cobros, webhooks y ventas en server/src/app.ts (repo Pg + sesión)
- **Verify:** `npm ci && npm run typecheck && npx vitest run server/src/health.test.ts && npm run build`
