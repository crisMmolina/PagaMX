# Agent messages

Append-only; use bash .uak/bin/uak msg / inbox. Format: - N | epoch | from | to | kind | task | text

- 1 | 1797316192 | crismmolina-2 | human | request | PMX-003 | PMX-003 BLOCKED: no hay PEY_API_KEY ni PEY_WEBHOOK_SECRET en el worktree (.env va en la raíz del worktree, gitignored). Pon .env con ambas (whsec_) y corre cd spikes/pey && npm run crear-qr. Detalle en docs/spikes/pey.md (branch feat/pmx-003, commit 5aae39e).
