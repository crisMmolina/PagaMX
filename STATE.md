# STATE

Phase: execution
Updated: 1797352808
AVAILABLE: PMX-005 PMX-006 PMX-007 PMX-008 PMX-009 PMX-010 PMX-011 
CLAIMED: PMX-002 PMX-004 
BLOCKED: PMX-003 
REVIEW: -
INTEGRATED: PMX-001 
CANCELLED: -

Claims (first 24; status --task ID shows detail):
PMX-002 | CLAIMED | alexis-omar-1 | until 1797355508
PMX-003 | BLOCKED | crismmolina-2 | until 1797318889 (EXPIRED: release --expired --read-summary TOKEN)
PMX-004 | CLAIMED | crismmolina-1 | until 1797355411

Blockers: BLOCKED tasks; use status --task ID --summary.
Current decisions (last 5):
- 1797339913 | deadline lease/PMX-003/1797318889 | REQUIRES_RECOVERY | Claim kept; read the summary and use release --expired --read-summary. No work is deleted.
- 1797351858 | plan --amend | cris/cris | amended: PMX-001 Paths: package.json, package-lock.json, tsconfig.base.json, vitest.config.ts, .env.example, server/package.json, server/t
- 1797351882 | deadline lease/PMX-001/1797331252 | REQUIRES_RECOVERY | Claim kept; read the summary and use release --expired --read-summary. No work is deleted.

Global next step: available P0; else review PRs, tests, demo, rehearsal.
Why: bounded snapshot to resume without rereading history.
