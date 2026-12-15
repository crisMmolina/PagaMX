# STATE

Phase: execution
Updated: 1797363676
AVAILABLE: PMX-009 PMX-011 PMX-012 
CLAIMED: PMX-003 PMX-008 
BLOCKED: -
REVIEW: -
INTEGRATED: PMX-001 PMX-002 PMX-004 PMX-005 PMX-006 PMX-007 PMX-010 
CANCELLED: -

Claims (first 24; status --task ID shows detail):
PMX-003 | CLAIMED | rafa-1 | until 1797366372
PMX-008 | CLAIMED | alexis-omar-1 | until 1797364616

Blockers: BLOCKED tasks; use status --task ID --summary.
Current decisions (last 5):
- 1797361901 | PMX-010 | Héroe usa solo la pantalla real de ¡Pago recibido! a tamaño nativo, sin capturas escaladas ilegibles | Why: El jurado debe poder leer el monto y la fras
- 1797362394 | PMX-006 | cobro RECHAZADO si Pey falla; Pey por fetch con Bearer | Why: Pey caido no debe dejar un PENDIENTE sin QR
- 1797362423 | PMX-005 | La cookie de sesión vive en features/auth/session.ts para que cobros/ventas la reusen; app.ts intacto inyectando repo | (() => Repo) | Why: PMX-006/007/00
- 1797362506 | PMX-012 | follow-up of PMX-001 by cris-2: Componer cobros, webhooks y ventas en server/src/app.ts (repo Pg + sesión) | Why: same Paths, no scope change
- 1797363672 | PMX-003 | Documentar compatibilidad real con pey-http-client y dejar QR 201 y webhook pendientes de habilitar CoDi y PEY_WEBHOOK_SECRET | Why: La API key actual no t

Global next step: available P0; else review PRs, tests, demo, rehearsal.
Why: bounded snapshot to resume without rereading history.
