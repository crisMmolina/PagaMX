# STATE

Phase: execution
Updated: 1797371915
AVAILABLE: PMX-009 PMX-011 PMX-003 
CLAIMED: PMX-008 PMX-013 
BLOCKED: -
REVIEW: -
INTEGRATED: PMX-001 PMX-002 PMX-004 PMX-005 PMX-006 PMX-007 PMX-010 PMX-012 
CANCELLED: -

Claims (first 24; status --task ID shows detail):
PMX-008 | CLAIMED | rafa-2 | until 1797373452
PMX-013 | CLAIMED | alexis-omar-4 | until 1797374615

Blockers: BLOCKED tasks; use status --task ID --summary.
Current decisions (last 5):
- 1797364617 | deadline lease/PMX-008/1797364616 | REQUIRES_RECOVERY | Claim kept; read the summary and use release --expired --read-summary. No work is deleted.
- 1797366442 | plan --amend | Rafa3/Rafa3 | amended: PMX-012 Paths: package.json, package-lock.json, tsconfig.base.json, vitest.config.ts, .env.example, server/package.json, server
- 1797366806 | PMX-012 | Usar lazyRepo(repoPorDefecto) y deteccion estructural de createVentasRouter/montarVentas para compatibilidad inmediata con PMX-008 | Why: Evita exigir DATA
- 1797370610 | deadline lease/PMX-008/1797367335 | REQUIRES_RECOVERY | Claim kept; read the summary and use release --expired --read-summary. No work is deleted.
- 1797371907 | PMX-013 | follow-up of PMX-007 by alexis-omar-4: PMX-007 follow-up: redelivery tras fallo parcial completa la venta (review #54) | Why: same Paths, no scope change

Global next step: available P0; else review PRs, tests, demo, rehearsal.
Why: bounded snapshot to resume without rereading history.
