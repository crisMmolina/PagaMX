# worklog/WL-1797362133-alexis-omar-3-PMX-006-hack.hGREbg.md · PMX-006

## Live summary
- Done: tests 10/10; Verify OK; commit c432731
- Decision: cobro RECHAZADO si Pey falla; Pey por fetch con Bearer
- Why: Pey caido no debe dejar un PENDIENTE sin QR
- Failing: -
- Commands: npx vitest run server/src/features/cobros server/src/pey web/src/features/cobros
- Next: critic SHIP, uak done

## History
- 1797362133 | CLAIMED | alexis-omar-3 | claim; next: test `creates_cobro_and_calls_pey_with_fixed_amount` con `FakePeyClient` y `FakeRepo`. | Harness: unknown | Model: unknown
- 1797362394 | CLAIMED | alexis-omar-3 | checkpoint; next: critic SHIP, uak done | Harness: unknown | Model: unknown
