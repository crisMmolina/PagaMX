# STATE

Phase: execution
Updated: 1797366559
AVAILABLE: PMX-009 PMX-011 PMX-003 
CLAIMED: PMX-008 PMX-012 
BLOCKED: -
REVIEW: -
INTEGRATED: PMX-001 PMX-002 PMX-004 PMX-005 PMX-006 PMX-007 PMX-010 
CANCELLED: -

Claims (first 24; status --task ID shows detail):
PMX-008 | CLAIMED | cris-1 | until 1797367335
PMX-012 | CLAIMED | rafa-2 | until 1797369259

Blockers: BLOCKED tasks; use status --task ID --summary.
Current decisions (last 5):
- 1797362423 | PMX-005 | La cookie de sesión vive en features/auth/session.ts para que cobros/ventas la reusen; app.ts intacto inyectando repo | (() => Repo) | Why: PMX-006/007/00
- 1797362506 | PMX-012 | follow-up of PMX-001 by cris-2: Componer cobros, webhooks y ventas en server/src/app.ts (repo Pg + sesión) | Why: same Paths, no scope change
- 1797363672 | PMX-003 | Documentar compatibilidad real con pey-http-client y dejar QR 201 y webhook pendientes de habilitar CoDi y PEY_WEBHOOK_SECRET | Why: La API key actual no t
- 1797364617 | deadline lease/PMX-008/1797364616 | REQUIRES_RECOVERY | Claim kept; read the summary and use release --expired --read-summary. No work is deleted.
- 1797366442 | plan --amend | Rafa3/Rafa3 | amended: PMX-012 Paths: package.json, package-lock.json, tsconfig.base.json, vitest.config.ts, .env.example, server/package.json, server

Global next step: available P0; else review PRs, tests, demo, rehearsal.
Why: bounded snapshot to resume without rereading history.
