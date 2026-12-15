# STATE

Phase: execution
Updated: 1797362180
AVAILABLE: PMX-009 PMX-011 PMX-003 
CLAIMED: PMX-005 PMX-006 PMX-007 PMX-008 
BLOCKED: -
REVIEW: PMX-010 
INTEGRATED: PMX-001 PMX-002 PMX-004 
CANCELLED: -

Claims (first 24; status --task ID shows detail):
PMX-005 | CLAIMED | cris-2 | until 1797364664
PMX-006 | CLAIMED | alexis-omar-3 | until 1797364833
PMX-007 | CLAIMED | alexis-omar-4 | until 1797364845
PMX-008 | CLAIMED | alexis-omar-1 | until 1797364616
PMX-010 | REVIEW | cris-1 | until 1797376336

Blockers: BLOCKED tasks; use status --task ID --summary.
Current decisions (last 5):
- 1797351858 | plan --amend | cris/cris | amended: PMX-001 Paths: package.json, package-lock.json, tsconfig.base.json, vitest.config.ts, .env.example, server/package.json, server/t
- 1797351882 | deadline lease/PMX-001/1797331252 | REQUIRES_RECOVERY | Claim kept; read the summary and use release --expired --read-summary. No work is deleted.
- 1797353135 | PMX-002 | Repo lanza DuplicateKeyError; amount_centavos explícito; seed por día reusa comercio demo | Why: idempotencia por UNIQUE en DB y Fakes; montos centavos; 
- 1797355547 | deadline decision/PMX-004-1797353975/1797354875 | BLOCKED_OTHER_TASK | Option: Direction R1 v1 Tianguis en mapa; Why: cris picked v1 first (v5 second) by looking at 
- 1797361901 | PMX-010 | Héroe usa solo la pantalla real de ¡Pago recibido! a tamaño nativo, sin capturas escaladas ilegibles | Why: El jurado debe poder leer el monto y la fras

Global next step: available P0; else review PRs, tests, demo, rehearsal.
Why: bounded snapshot to resume without rereading history.
