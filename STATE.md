# STATE

Phase: execution
Updated: 1797354007
AVAILABLE: PMX-005 PMX-006 PMX-007 PMX-008 PMX-009 PMX-010 PMX-011 PMX-003 
CLAIMED: -
BLOCKED: -
REVIEW: PMX-002 PMX-004 
INTEGRATED: PMX-001 
CANCELLED: -

Claims (first 24; status --task ID shows detail):
PMX-002 | REVIEW | alexis-omar-1 | until 1797367535
PMX-004 | REVIEW | crismmolina-1 | until 1797368388

Blockers: BLOCKED tasks; use status --task ID --summary.
Current decisions (last 5):
- 1797339913 | deadline lease/PMX-003/1797318889 | REQUIRES_RECOVERY | Claim kept; read the summary and use release --expired --read-summary. No work is deleted.
- 1797351858 | plan --amend | cris/cris | amended: PMX-001 Paths: package.json, package-lock.json, tsconfig.base.json, vitest.config.ts, .env.example, server/package.json, server/t
- 1797351882 | deadline lease/PMX-001/1797331252 | REQUIRES_RECOVERY | Claim kept; read the summary and use release --expired --read-summary. No work is deleted.
- 1797353135 | PMX-002 | Repo lanza DuplicateKeyError; amount_centavos explícito; seed por día reusa comercio demo | Why: idempotencia por UNIQUE en DB y Fakes; montos centavos; 

Global next step: available P0; else review PRs, tests, demo, rehearsal.
Why: bounded snapshot to resume without rereading history.
