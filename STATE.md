# STATE

Phase: feature freeze; authorized fixes, rehearsal and submission only
Updated: 1797389298
AVAILABLE: PMX-011 PMX-003 PMX-009 
CLAIMED: -
BLOCKED: -
REVIEW: PMX-016 
INTEGRATED: PMX-001 PMX-002 PMX-004 PMX-005 PMX-006 PMX-007 PMX-008 PMX-010 PMX-012 PMX-013 PMX-014 PMX-015 
CANCELLED: -

Claims (first 24; status --task ID shows detail):
PMX-016 | REVIEW | rafa-2 | until 1797391991

Blockers: BLOCKED tasks; use status --task ID --summary.
Current decisions (last 5):
- 1797375244 | PMX-009 | e2e-live.sh corre checks completos contra LIVE_URL y smoke de produccion local cuando Live-URL aun es - | Why: Permite validar el empaquetado de produccion
- 1797375702 | PMX-014 | follow-up of PMX-006 by alexis-omar-3: PeyError conserva error.type y error.message de Pey | Why: same Paths, no scope change
- 1797375712 | PMX-015 | follow-up of PMX-007 by alexis-omar-4: PMX-007 follow-up: pantalla Pagado real (monto del cobro, voz, Nuevo cobro) + nit es_adicional tras reintento | Why:
- 1797377193 | PMX-016 | follow-up of PMX-005 by rafa-2: Inicio muestra total real del dia desde /api/ventas?dia=hoy | Why: same Paths, no scope change
- 1797389298 | deadline freeze/event/1797387879 | FREEZE_DEMO_FIXES_ONLY | New claims only with Freeze-Allowed: yes; respect authorization.

Global next step: available P0; else review PRs, tests, demo, rehearsal.
Why: bounded snapshot to resume without rereading history.
