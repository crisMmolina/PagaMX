# TASKS · stateless backlog

State lives on the `claims` branch (`uak status`); this file holds only tasks. IDs are `PMX-NNN`.
Priority is `P0/P1/P2`. Type is `setup/contract/spike/feature/bug/integration/demo/docs`. Check the graph with `uak graph`.

Plan v1 · Hackatón México 2026 · cierre 2026-12-15 23:59 America/Mexico_City. Solo el flujo P0 de `IDEA.md` §4.
Stack (IDEA §5): PWA React + Vite + TypeScript en `web/`, API Node + Express + TypeScript en `server/`, PostgreSQL (Supabase),
un solo servicio que sirve la API y el build de `web/`. Montos en centavos, día en America/Mexico_City.
Secretos (`PEY_API_KEY`, `PEY_WEBHOOK_SECRET`, `DATABASE_URL`, `SESSION_SECRET`) solo en `.env` / el hosting; los pone un humano.
P1/P2 (modo práctica, lecciones, offline, cancelar cobro) quedan fuera de v1; entran en una ola 2 con `uak plan` si sobra tiempo.

## PMX-001 · Esqueleto que arranca y se despliega

- **Type:** setup
- **Priority:** P0
- **Estimate:** 45 min
- **Rubric / Spec:** C3 · IDEA.md §5
- **Depends on:** None
- **Paths:** package.json, package-lock.json, tsconfig.base.json, vitest.config.ts, .env.example, server/package.json, server/tsconfig.json, server/src/index.ts, server/src/app.ts, server/src/features/auth/router.ts, server/src/features/cobros/router.ts, server/src/features/webhooks/router.ts, server/src/features/ventas/router.ts, server/src/health.test.ts, web/package.json, web/tsconfig.json, web/vite.config.ts, web/index.html, web/src/main.tsx, web/public/manifest.webmanifest, Dockerfile, render.yaml, .dockerignore, .github/workflows/, .uak/bin/smoke-project, .uak/bin/.smoke-project.provenance
- **Freeze-Allowed:** no
- **Acceptance:**
  - npm workspaces `server` y `web`; todas las dependencias previsibles instaladas de una vez: express, zod, pg, bcryptjs, cookie-session, standardwebhooks, express-rate-limit (server); react, react-dom, react-router-dom, qrcode (web); typescript, tsx, vite, @vitejs/plugin-react, vitest, supertest, @types/* (dev)
  - `server/src/app.ts` monta, en este orden, el router de webhooks con `express.raw({type: 'application/json'})` en `/api/webhooks`, luego `express.json()`, y los routers stub de `auth` (`/api/auth`, `/api/me`), `cobros` (`/api/cobros`) y `ventas` (`/api/ventas`); cada stub exporta un `Router` vacío que su tarea llena
  - `GET /api/health` → 200 `{ok:true}`; en producción el servidor sirve `web/dist` y hace fallback a `index.html`
  - `web/src/main.tsx` importa `./App` (lo escribe PMX-004) y registra el manifest PWA
  - `bash .uak/bin/uak deploy --write` genera Dockerfile + render.yaml; `.env.example` lista las 4 variables sin valores
  - CI corre `npm ci && npm run typecheck && npm test && npm run build`; `uak init-smoke` deja un smoke que arranca la app y pide `/api/health`
  - `bash .uak/bin/smoke` exits 0
- **Tests:** health_returns_ok, unknown_api_route_returns_404_json
- **Verify:** `npm ci && npm run typecheck && npx vitest run server/src/health.test.ts && npm run build`
- **Next step:** `npm init -y` con `workspaces: ["server","web"]`, luego `npm create vite@latest web -- --template react-ts` y ajustar.

## PMX-002 · Contrato: tipos, esquema SQL, repositorio, Fakes y fixtures de Pey

- **Type:** contract
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** C1, C3 · IDEA.md §5, §6
- **Depends on:** PMX-001
- **Uses contract:** PMX-003
- **Paths:** server/src/contract/, server/src/db/, server/src/fakes/, server/test/fixtures/
- **Freeze-Allowed:** no
- **Acceptance:**
  - `server/src/contract/`: tipos y esquemas zod de `Comercio`, `Cobro` (estado PENDIENTE|PAGADO|RECHAZADO|EXPIRADO), `PagoCodi`, `EventoWebhook`, `Venta` (EFECTIVO|CODI, origen app|offline_sync|demo_data), `ResumenDia`; formas de request/response de cada endpoint de IDEA §4; helper `estadoEfectivo(cobro, ahora)` que calcula EXPIRADO al leer
  - interfaz `PeyClient` (`crearQr({amount, concept, numRef, expiration, metadata})` → `{id, qrString, qrImage?}`, `getTransaction(id)`) e interfaz `Repo` con todos los métodos que usan PMX-005..008 (comercios, cobros, pagos con `transaction_id` UNIQUE, eventos con `webhook_id` UNIQUE, ventas con `client_uuid` UNIQUE, `resumenDia(comercioId, fecha)`)
  - `server/src/fakes/`: `FakePeyClient` y `FakeRepo` en memoria con las mismas restricciones UNIQUE
  - `server/src/db/`: migración `001_init.sql`, `PgRepo` que implementa `Repo`, y `seed-demo.ts` con el día de ejemplo (32 ventas, $2,450.00, 60/40) marcado `origen = demo_data`
  - `server/test/fixtures/pey/`: respuesta de `POST /codi/qr` y payload `codi.qr.payment_received` según https://docs.pey.mx (reemplazados por los reales de PMX-003 cuando lleguen)
  - montos siempre enteros en centavos
- **Tests:** fake_repo_rejects_duplicate_transaction_id, fake_repo_rejects_duplicate_webhook_id, cobro_without_payment_is_expired_after_expiration, resumen_dia_sums_cents_by_method_and_percentages_add_to_100
- **Verify:** `npm run typecheck && npx vitest run server/src/contract server/src/fakes`
- **Next step:** escribir `server/src/contract/types.ts` copiando las entidades de IDEA.md §6.

## PMX-003 · Spike: cobro CoDi real en producción de Pey y firma del webhook

- **Type:** spike
- **Priority:** P0
- **Estimate:** 30 min
- **Rubric / Spec:** C1 · IDEA.md §7
- **Depends on:** None
- **Paths:** spikes/pey/, docs/spikes/pey.md
- **Freeze-Allowed:** no
- **Acceptance:**
  - con la API key de producción que el humano puso en `.env`, `spikes/pey/crear-qr.ts` crea un QR de $1.00 (`expiration` 600) y guarda la respuesta sin secretos en `spikes/pey/fixtures/`
  - `docs/spikes/pey.md` responde: nombres exactos de los encabezados de firma y tolerancia de tiempo, si el webhook llega con un pago real, cuánto tarda, y qué cuenta recibe el dinero (prueba de Pey o propia)
  - un payload real copiado de «Webhook Logs» verifica con `standardwebhooks` y el secreto `whsec_`; uno alterado falla
  - si no hay acceso a producción todavía, el documento lo dice y avisa al humano con `uak msg`; nada se simula
- **Test-First:** no (spike: aprende la API real; las pruebas viven en PMX-006 y PMX-007)
- **Verify:** `test -s docs/spikes/pey.md && ls spikes/pey/fixtures/*.json`
- **Next step:** leer https://docs.pey.mx/openapi.json y escribir `spikes/pey/crear-qr.ts` con `fetch`.

## PMX-004 · Design lock: tokens, kit de UI, shell y pantallas fijas

- **Type:** feature
- **Priority:** P0
- **Estimate:** 45 min
- **Rubric / Spec:** C4 · IDEA.md §0, §4
- **Depends on:** PMX-001
- **Paths:** web/DESIGN.md, web/src/index.css, web/src/lib/ui/, web/src/App.tsx, web/public/design-lock/, web/src/features/inicio/index.tsx, web/src/features/auth/index.tsx, web/src/features/cobros/index.tsx, web/src/features/confirmacion/index.tsx, web/src/features/ventas/index.tsx, web/src/features/landing/index.tsx
- **Freeze-Allowed:** no
- **Acceptance:**
  - corre `/uak-design-lock`: el humano elige la dirección visual con capturas; nada de la dirección se escribe en este plan
  - `web/src/App.tsx` define las rutas `/` (landing), `/app` (inicio), `/app/login`, `/app/cobrar`, `/app/cobro/:id`, `/app/pagado/:id`, `/app/ventas`; cada una importa `web/src/features/<f>/index.tsx`, que aquí queda como stub que su tarea reemplaza
  - kit en `web/src/lib/ui/`: botón grande, teclado numérico, chip de estado (Pendiente/Pagado/Rechazado/Expirado), tarjeta de monto, todo con alto contraste y objetivo táctil ≥ 48 px
  - tres pantallas fijas en `web/public/design-lock/screens/` a 1280 y 390: Inicio, QR de cobro, ¡Pago recibido!
- **Test-First:** no (design lock: la dirección la elige el humano con capturas)
- **Verify:** `test -s web/DESIGN.md && ls web/public/design-lock/screens/*-1280.png && bash .uak/bin/uak lint`
- **Next step:** `/uak-design-lock` con el color de marca `#087B58` y los tokens de IDEA.md §0 como punto de partida.

## PMX-005 · Registro, login con PIN e Inicio del comerciante

- **Type:** feature
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** C3, C4 · IDEA.md §4 paso 1
- **Depends on:** PMX-001, PMX-002, PMX-004
- **Paths:** server/src/features/auth/, web/src/features/auth/, web/src/features/inicio/
- **Reads:** server/src/contract/, server/src/fakes/, web/src/lib/ui/
- **Freeze-Allowed:** no
- **Acceptance:**
  - Recipe: flow · Hero: los 3 botones grandes Cobrar, Registrar efectivo y Mis ventas
  - `POST /api/auth/registro` (nombre del negocio, contacto, teléfono, PIN de 4–6 dígitos) guarda el PIN con bcrypt; `POST /api/auth/login` abre sesión con cookie httpOnly; `GET /api/me` devuelve el comercio o 401
  - 5 intentos fallidos por teléfono en 15 min → 429
  - Inicio muestra «Bienvenido, {contacto}» y los 3 botones; el modo asistido está activo por defecto
  - existe una cuenta demo («Frutas y verduras Don José») creada por el seed, con credenciales de prueba para el jurado documentadas en PMX-011
- **Tests:** registers_comercio_and_stores_hashed_pin, login_with_wrong_pin_returns_401, sixth_failed_login_is_rate_limited, me_without_session_returns_401
- **Verify:** `npm run typecheck && npx vitest run server/src/features/auth web/src/features/auth web/src/features/inicio`
- **Next step:** llenar `server/src/features/auth/router.ts` contra `FakeRepo` con supertest.

## PMX-006 · Nuevo cobro: monto → QR CoDi real de Pey → esperando pago

- **Type:** feature
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** C1 · IDEA.md §4 pasos 2–3, §5 punto 1
- **Depends on:** PMX-001, PMX-002, PMX-004
- **Uses contract:** PMX-003
- **Paths:** server/src/features/cobros/, server/src/pey/, web/src/features/cobros/
- **Reads:** server/src/contract/, server/src/fakes/, web/src/lib/ui/
- **Freeze-Allowed:** no
- **Acceptance:**
  - Recipe: flow · Hero: el QR con «Frutas y verduras Don José · $85.00» y los 3 pasos para pagar
  - `POST /api/cobros {monto_centavos}` (sesión requerida) llama a `PeyClient.crearQr` con `concept` ≤ 40 caracteres (nombre del negocio), `numRef` de 1–7 dígitos, `expiration` 600 y `metadata.cobroId`; guarda `pey_qr_id`, `qr_string`, `expira_en`; responde 201
  - `server/src/pey/` implementa `PeyClient` real con `fetch` a `https://api.pey.mx` y `Authorization: Bearer PEY_API_KEY`; la llave nunca llega al cliente
  - monto ≤ 0 o no entero → 400 sin llamar a Pey; error 429/5xx de Pey → 502 con mensaje claro
  - `GET /api/cobros/:id` devuelve el estado efectivo (EXPIRADO calculado al leer); solo el dueño lo ve
  - pantalla Nuevo cobro con teclado grande; pantalla QR dibujada desde `qrString` (fallback `qrImage`) que consulta cada 2 s y navega a `/app/pagado/:id` al ver PAGADO; el toque en «Generar QR» desbloquea el audio
  - más de 10 cobros por minuto por comercio → 429
- **Tests:** creates_cobro_and_calls_pey_with_fixed_amount, rejects_non_positive_amount_without_calling_pey, maps_pey_error_to_502, get_cobro_reports_expired_after_expiration, other_comercio_cannot_read_cobro
- **Verify:** `npm run typecheck && npx vitest run server/src/features/cobros server/src/pey web/src/features/cobros`
- **Next step:** test `creates_cobro_and_calls_pey_with_fixed_amount` con `FakePeyClient` y `FakeRepo`.

## PMX-007 · Webhook firmado → Pagado + «¡Pago recibido!» con voz

- **Type:** feature
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** C1, C5 · IDEA.md §4 paso 4, §5 puntos 2–4, §8 A1–A4, A6
- **Depends on:** PMX-001, PMX-002, PMX-004
- **Uses contract:** PMX-003, PMX-006
- **Paths:** server/src/features/webhooks/, web/src/features/confirmacion/, web/src/lib/voz.ts, web/src/lib/voz.test.ts
- **Reads:** server/src/contract/, server/src/fakes/, web/src/lib/ui/
- **Freeze-Allowed:** no
- **Acceptance:**
  - Recipe: detail · Hero: el ✓ y «¡Pago recibido! $85.00»
  - `POST /api/webhooks/pey` verifica la firma Standard Webhooks sobre el cuerpo crudo con `PEY_WEBHOOK_SECRET`; firma inválida o vieja → 401 y nada cambia
  - `codi.qr.payment_received` válido: si `codiQrId` coincide y `amount` = monto, el cobro pasa a PAGADO, se crea un `PagoCodi` y exactamente 1 `Venta` CODI; responde 2xx en < 1 s
  - mismo `webhook-id` o `transactionId` otra vez → 2xx y ninguna venta nueva
  - segundo pago sobre un QR ya PAGADO → venta adicional con `es_adicional = true`; pago sobre un cobro EXPIRADO → se registra y se marca para revisión
  - pantalla «¡Pago recibido!» con monto y botón Nuevo cobro; `voz.ts` dice «Has recibido un pago de 85 pesos. La operación fue exitosa» (con centavos: «85 pesos con 50 centavos») en `es-MX`, con fallback a cualquier `es-*` y vibración
- **Tests:** rejects_invalid_signature_without_changes, valid_payment_marks_cobro_paid_and_creates_one_sale, duplicate_delivery_creates_no_second_sale, second_payment_on_same_qr_is_marked_additional, speech_text_says_pesos_and_centavos
- **Verify:** `npm run typecheck && npx vitest run server/src/features/webhooks web/src/lib/voz.test.ts web/src/features/confirmacion`
- **Next step:** test `rejects_invalid_signature_without_changes` con el fixture `server/test/fixtures/pey/` firmado con un secreto de prueba.

## PMX-008 · Registrar efectivo y Mis ventas (resumen del día)

- **Type:** feature
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** C2, C5 · IDEA.md §4 pasos 5–6, §8 A7
- **Depends on:** PMX-001, PMX-002, PMX-004
- **Paths:** server/src/features/ventas/, web/src/features/ventas/
- **Reads:** server/src/contract/, server/src/fakes/, web/src/lib/ui/
- **Freeze-Allowed:** no
- **Acceptance:**
  - Recipe: dashboard · Hero: el total del día con la barra efectivo vs CoDi
  - `POST /api/ventas/efectivo {monto_centavos, client_uuid}` crea una venta EFECTIVO; el mismo `client_uuid` dos veces → una sola venta
  - `GET /api/ventas?dia=hoy` devuelve el resumen del día en America/Mexico_City (total, efectivo, CoDi, % con 1 decimal que suman 100, nº de ventas y digitales) y el historial con el estado de cada cobro
  - las ventas `demo_data` se muestran con la etiqueta «Datos de ejemplo»
- **Tests:** registers_cash_sale, same_client_uuid_creates_one_sale, summary_uses_mexico_city_day, summary_percentages_round_to_one_decimal_and_add_to_100
- **Verify:** `npm run typecheck && npx vitest run server/src/features/ventas web/src/features/ventas`
- **Next step:** test `registers_cash_sale` contra `FakeRepo`.

## PMX-009 · Producción: deploy público, webhook registrado y cobro real de punta a punta

- **Type:** integration
- **Priority:** P0
- **Estimate:** 60 min
- **Rubric / Spec:** C1, C3 · IDEA.md §8 entregables
- **Depends on:** PMX-005, PMX-006, PMX-007, PMX-008
- **Uses contract:** PMX-003
- **Paths:** docs/deploy.md, scripts/e2e-live.sh
- **Freeze-Allowed:** yes
- **Acceptance:**
  - la app corre en una URL HTTPS pública sin invitación (Render vía `render.yaml`) con Postgres; el humano pone las 4 variables en el hosting
  - la migración y el seed demo corren en producción; el humano registra `https://<dominio>/api/webhooks/pey` en el portal de Pey
  - un cobro real de $1.00 desde la cuenta demo llega a «¡Pago recibido!» con voz; el `transactionId` queda anotado en `docs/deploy.md`
  - `Live-URL:` en `.uak/PROJECT.md` lo cambia el humano por PR/commit propio
- **Test-First:** no (integración en producción; las pruebas viven en PMX-005..008)
- **Verify:** `bash scripts/e2e-live.sh`
- **Next step:** `bash .uak/bin/uak deploy` y seguir sus pasos para Render; `scripts/e2e-live.sh` hace `curl -fsS $LIVE_URL/api/health`.

## PMX-010 · Landing: la página que el jurado abre primero

- **Type:** feature
- **Priority:** P0
- **Estimate:** 45 min
- **Rubric / Spec:** C2, C4, C5 · IDEA.md §1, §3, §10
- **Depends on:** PMX-001, PMX-004
- **Uses contract:** PMX-006, PMX-007
- **Paths:** web/src/features/landing/, web/public/landing/
- **Reads:** web/src/lib/ui/
- **Freeze-Allowed:** yes
- **Acceptance:**
  - Recipe: landing · Hero: la pantalla real «¡Pago recibido!» con la frase de la voz
  - hecha con la skill `landing-story`: la línea de IDEA §1, una cifra con fuente de §10 (85.2 % paga en efectivo hasta $500, ENIF 2024), el wow como captura real, tres pasos, y botón «Probar la demo» a `/app/login`
  - no dice ni sugiere que Pey, CoDi o Banco de México avalan el proyecto; dice «usa CoDi con el API de pey»
  - capturas a 1280×720 y 390×844 en `web/public/landing/`
- **Test-First:** no (página de presentación; se valida con design-lint y capturas)
- **Verify:** `npm --prefix web run build && bash .uak/bin/design-lint && ls web/public/landing/*1280*.png web/public/landing/*390*.png`
- **Next step:** invocar la skill `landing-story` con IDEA.md §1, §3 y §10.

## PMX-011 · Entrega: video ≤ 3 min, descripción, instrucciones y declaración

- **Type:** demo
- **Priority:** P0
- **Estimate:** 45 min
- **Rubric / Spec:** C1–C5 · reglas §10
- **Depends on:** PMX-009
- **Paths:** docs/submission/, README.md
- **Freeze-Allowed:** yes
- **Acceptance:**
  - `docs/submission/descripcion.md` ≤ 500 palabras que dice explícitamente cómo usa el API de pey (crear QR + webhook firmado)
  - `docs/submission/instrucciones.md` ≤ 1000 palabras con la URL pública y las credenciales de prueba de la cuenta demo
  - `docs/submission/declaracion.md`: componentes previos y de terceros (librerías npm, kit UPIIXIA) o «ninguno» donde aplique
  - `docs/submission/guion-video.md` con el guion de IDEA §4; el humano graba el video con un cobro real y pega el link
  - `README.md` explica qué es PagaMX y cómo correrlo; checklist del Portal con los 7 elementos obligatorios
- **Test-First:** no (documentos de entrega)
- **Verify:** `test $(wc -w < docs/submission/descripcion.md) -le 500 && test $(wc -w < docs/submission/instrucciones.md) -le 1000 && test -s docs/submission/declaracion.md`
- **Next step:** `/uak-demo` y escribir `docs/submission/descripcion.md`.
