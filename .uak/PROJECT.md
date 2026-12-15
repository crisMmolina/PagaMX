# PROJECT · Hackatón México 2026 — PagaMX (sprint mode)

> Filled in by `/uak-setup` with the human at minute 0. uak reads the flat fields of the last block from
> the remote `main`, so a stale worktree can never change permissions.

## Event
| Field | Value |
|---|---|
| Event / challenge | Hackatón México 2026 (SpaceXAI · Pey · AI Builders México): nueva experiencia de pago con CoDi y la API de Pey · https://hackatonmexico.com · reglas: https://hackatonmexico.com/reglas |
| Start | Oficial 2026-11-14 · build de este repo: 2026-12-15 00:10 America/Mexico_City |
| Official deadline | 2026-12-15 23:59 America/Mexico_City (postulación y entrega; solo cuenta el sello del Portal, sin entregas tardías) · platforms: Portal https://pey.build |
| Freeze | 2026-12-15 20:24 America/Mexico_City (`uak clock`) → `Freeze-Epoch` |
| Clean rehearsal / plan B | 2026-12-15 22:04 · video plan B v1 a las 12:04 |
| Internal submission | 2026-12-15 23:01 |
| Humans | cris: líder y desarrollo · submission owner: cris (Representante) · resto del equipo [To validate] |
| Agents | cris-1, cris-2 |
| Machines | laptop de cris (macOS) · ports already taken: [To validate] |

## Official rubric (weights sum to 100)
| ID | Criterion | Weight | Evidence in the demo |
|---|---|---:|---|
| C1 | Uso de CoDi y del API de pey (cobro real, bien resuelto, claro para quien paga) | 30 | Pasos 2–4 de IDEA §4 en producción dentro del video; voz y "Pagado" solo con webhook firmado |
| C2 | Impacto y relevancia | 25 | Personas de IDEA §2, cifras de §10, pasos 5–6 (efectivo + CoDi) |
| C3 | Ejecución técnica | 15 | Test-First, firma verificada, idempotencia, expiración, secretos fuera del repo |
| C4 | Experiencia y diseño | 15 | Modo asistido, botones grandes, voz, wow en ≤45 s |
| C5 | Originalidad | 15 | Confirmación auditiva verificada contra comprobantes falsos, registro híbrido |

Desempate: mayor C1, luego C2, luego presidencia del jurado. Cada criterio 1–10, promedio ponderado.

## Event rules
| Topic | Confirmed rule | Source |
|---|---|---|
| AI use / prior code | IA permitida sin restricción ni declaración. Código previo permitido si se declara qué existía antes; la integración con pey debe ser nueva | https://hackatonmexico.com/reglas §9 |
| Data and licenses | Respetar licencias de terceros; credenciales de API nunca en repo público ni en el cliente; un solo adulto titular de credenciales | https://hackatonmexico.com/reglas §8, §9 |
| Pitch and video limits | Video ≤ 3 min con un cobro CoDi completo (del Mensaje de Cobro a la reacción). Sin límite de pitch; deck opcional. Descripción ≤ 500 palabras, instrucciones de prueba ≤ 1000 | https://hackatonmexico.com/reglas §10 |
| Repository requirements and disqualification rules | Repo opcional (público o privado con lectura). Obligatorio: API de pey cobrando con CoDi en producción; integración simulada o decorativa no cumple. Descalifica: entrega incompleta, demo/video caídos al cierre, nombre que sugiera aval de pey/CoDi/Banxico, componentes previos sin declarar, info falsa, cuentas concentradoras | https://hackatonmexico.com/reglas §6, §7, §10, §13 |
| Sponsor requirements, if required by the official rules | Usar el API de pey para cobrar con CoDi (QR, push o link) y reaccionar al resultado | https://hackatonmexico.com/reglas §6.2 |

## Plan B
- A video of the whole flow at `docs/demo/plan-b.mp4` (v1 at 12:04, final at 22:04). Use it if la red, Pey, el banco o el webhook fallan.

## Executable config
A human sets `yes`. A missing field means `no`.

```text
Mode: sprint
Backlog-Proposed-Epoch: 0
Backlog-Approved: yes
Autonomy: yes
Auto-Merge: yes
Review-Mode: claims
Plan-Channel: claims
Freeze-Epoch: 1797387879
Lease-Seconds: 2700
Review-Lease-Seconds: 14400
Events-Per-Session: 100
Checkpoint-Percent: 60
Merge-Lease-Seconds: 1800
Merge-Wait-Seconds: 180
Merge-Adopt-Seconds: 300
Max-Parallel-Subagents: 4
Opus-Subagents-Per-Session: 2
Pace: auto
Subagent-Hard-Cap: 6
Strong-Hard-Cap: 3
Subagents-Per-Session: 40
Subagents-Per-Machine: 8
Subagent-Burst-Per-Minute: 6
Max-Worktree-Agents: 6
Blackbox: on
Live-URL: -
Additive-Paths: -
Test-First: yes
```
Start-Epoch: 1797315000
Deadline-Epoch: 1797400740
