# worklog/WL-1797316095-crismmolina-2-PMX-003-hack.Lf6lUH.md · PMX-003

## Live summary
- Done: POST /codi/qr real probado contra api.pey.mx; respuesta 400 INVALID_STATE capturada sin secretos en crear-qr-400.json y documentada en docs/spikes/pey.md
- Decision: Documentar compatibilidad real con pey-http-client y dejar QR 201 y webhook pendientes de habilitar CoDi y PEY_WEBHOOK_SECRET
- Why: La API key actual no tiene CoDi habilitado en Pey (INVALID_STATE) y aun falta PEY_WEBHOOK_SECRET; nada se simula
- Failing: crear-qr.ts HTTP 400 API key does not have CoDi enabled
- Commands: npm --prefix spikes/pey run crear-qr && test -s docs/spikes/pey.md && ls spikes/pey/fixtures/*.json && bash .uak/bin/secret-scan
- Next: Habilitar CoDi en PEY_API_KEY en el portal de Pey y agregar PEY_WEBHOOK_SECRET para capturar HTTP 201 y webhook real

## History
- 1797316095 | CLAIMED | crismmolina-2 | claim; next: leer https://docs.pey.mx/openapi.json y escribir `spikes/pey/crear-qr.ts` con `fetch`. | Harness: unknown | Model: unknown
- 1797316189 | BLOCKED | crismmolina-2 | PEY_API_KEY y PEY_WEBHOOK_SECRET no disponibles en el worktree (.env ausente); crear-qr.ts salió con exit 2 sin llamar a Pey. Verify falla: no hay spikes/pey/fixtures/*.json | Harness: unknown | Model: unknown
- 1797352843 | AVAILABLE | crismmolina-3 | release; claim released by crismmolina-3; reason: -; summary kept | Harness: claude-code | Model: unknown
- 1797363567 | CLAIMED | rafa-1 | claim; next: Correr crear-qr.ts con PEY_API_KEY real y documentar respuesta en docs/spikes/pey.md | Harness: antigravity | Model: gemini
- 1797363672 | CLAIMED | rafa-1 | checkpoint; next: Habilitar CoDi en PEY_API_KEY en el portal de Pey y agregar PEY_WEBHOOK_SECRET para capturar HTTP 201 y webhook real | Harness: antigravity | Model: gemini
- 1797363922 | AVAILABLE | rafa-1 | release; claim released by rafa-1; reason: -; summary kept | Harness: antigravity | Model: gemini
- 1797389708 | CLAIMED | alexis-omar-2 | claim; next: Habilitar CoDi en PEY_API_KEY en el portal de Pey y agregar PEY_WEBHOOK_SECRET para capturar HTTP 201 y webhook real | Harness: unknown | Model: unknown
