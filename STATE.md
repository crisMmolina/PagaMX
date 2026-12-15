# STATE

Phase: execution
Updated: 1797370606
AVAILABLE: PMX-009 PMX-011 PMX-003 
CLAIMED: PMX-008 
BLOCKED: -
REVIEW: PMX-012 
INTEGRATED: PMX-001 PMX-002 PMX-004 PMX-005 PMX-006 PMX-007 PMX-010 
CANCELLED: -

Claims (first 24; status --task ID shows detail):
PMX-008 | CLAIMED | cris-1 | until 1797367335 (EXPIRED: release --expired --read-summary TOKEN)
PMX-012 | REVIEW | rafa-2 | until 1797381206

Blockers: BLOCKED tasks; use status --task ID --summary.
Current decisions (last 5):
- 1797362506 | PMX-012 | follow-up of PMX-001 by cris-2: Componer cobros, webhooks y ventas en server/src/app.ts (repo Pg + sesión) | Why: same Paths, no scope change
- 1797363672 | PMX-003 | Documentar compatibilidad real con pey-http-client y dejar QR 201 y webhook pendientes de habilitar CoDi y PEY_WEBHOOK_SECRET | Why: La API key actual no t
- 1797364617 | deadline lease/PMX-008/1797364616 | REQUIRES_RECOVERY | Claim kept; read the summary and use release --expired --read-summary. No work is deleted.
- 1797366442 | plan --amend | Rafa3/Rafa3 | amended: PMX-012 Paths: package.json, package-lock.json, tsconfig.base.json, vitest.config.ts, .env.example, server/package.json, server
- 1797366806 | PMX-012 | Usar lazyRepo(repoPorDefecto) y deteccion estructural de createVentasRouter/montarVentas para compatibilidad inmediata con PMX-008 | Why: Evita exigir DATA

Global next step: available P0; else review PRs, tests, demo, rehearsal.
Why: bounded snapshot to resume without rereading history.
