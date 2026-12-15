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

## PMX-013 · PMX-007 follow-up: redelivery tras fallo parcial completa la venta (review #54) (follow-up of PMX-007)

- **Type:** follow-up
- **Priority:** P1
- **Depends on:** PMX-007
- **Follow-up of:** PMX-007
- **Paths:** server/src/features/webhooks/, web/src/features/confirmacion/, web/src/lib/voz.ts, web/src/lib/voz.test.ts
- **Freeze-Allowed:** no
- **Acceptance:**
  - PMX-007 follow-up: redelivery tras fallo parcial completa la venta (review #54)
- **Verify:** `npm run typecheck && npx vitest run server/src/features/webhooks web/src/lib/voz.test.ts web/src/features/confirmacion`

## PMX-014 · PeyError conserva error.type y error.message de Pey (follow-up of PMX-006)

- **Type:** follow-up
- **Priority:** P1
- **Depends on:** PMX-006
- **Follow-up of:** PMX-006
- **Paths:** server/src/features/cobros/, server/src/pey/, web/src/features/cobros/
- **Freeze-Allowed:** no
- **Acceptance:**
  - PeyError conserva error.type y error.message de Pey
- **Verify:** `npm run typecheck && npx vitest run server/src/features/cobros server/src/pey web/src/features/cobros`

## PMX-015 · PMX-007 follow-up: pantalla Pagado real (monto del cobro, voz, Nuevo cobro) + nit es_adicional tras reintento (follow-up of PMX-007)

- **Type:** follow-up
- **Priority:** P1
- **Depends on:** PMX-007
- **Follow-up of:** PMX-007
- **Paths:** server/src/features/webhooks/, web/src/features/confirmacion/, web/src/lib/voz.ts, web/src/lib/voz.test.ts
- **Freeze-Allowed:** no
- **Acceptance:**
  - PMX-007 follow-up: pantalla Pagado real (monto del cobro, voz, Nuevo cobro) + nit es_adicional tras reintento
- **Verify:** `npm run typecheck && npx vitest run server/src/features/webhooks web/src/lib/voz.test.ts web/src/features/confirmacion`

## PMX-016 · Inicio muestra total real del dia desde /api/ventas?dia=hoy (follow-up of PMX-005)

- **Type:** follow-up
- **Priority:** P1
- **Depends on:** PMX-005
- **Follow-up of:** PMX-005
- **Paths:** server/src/features/auth/, web/src/features/auth/, web/src/features/inicio/
- **Freeze-Allowed:** no
- **Acceptance:**
  - Inicio muestra total real del dia desde /api/ventas?dia=hoy
- **Verify:** `npm run typecheck && npx vitest run server/src/features/auth web/src/features/auth web/src/features/inicio`
