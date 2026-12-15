# Shared-file owners

One writer per shared file. Others ask the owner with `uak msg ID --kind request`. Patterns are relative, with no spaces; directories end in `/`.
An owner is not a prerequisite for everyone: consumers work on published contracts and mocks. To transfer ownership, open a PR to main.

| Pattern | Owner task |
|---|---|
| package.json | PMX-001 |
| package-lock.json | PMX-001 |
| server/package.json | PMX-001 |
| web/package.json | PMX-001 |
| server/src/app.ts | PMX-001 |
| web/src/main.tsx | PMX-001 |
| Dockerfile | PMX-001 |
| render.yaml | PMX-001 |
| .github/workflows/ | PMX-001 |
| .env.example | PMX-001 |
| server/src/contract/ | PMX-002 |
| server/src/db/ | PMX-002 |
| server/src/fakes/ | PMX-002 |
| web/DESIGN.md | PMX-004 |
| web/src/App.tsx | PMX-004 |
| web/src/lib/ui/ | PMX-004 |
| web/src/index.css | PMX-004 |
