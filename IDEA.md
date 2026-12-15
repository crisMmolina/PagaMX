# IDEA · PagaMX

**Challenge:** construir una nueva experiencia de pago digital con CoDi y la API de Pey, que la gente pueda usar de verdad. El camino más cercano de la hoja de ideas del hackatón es «Negocios que cobran y entregan», idea 1, *Del QR a la solicitud de pago* [Recommended] · **Event:** Hackatón México 2026, de SpaceXAI, Pey y AI Builders México, con SEDECO y Utopía. Es en línea, del 14 nov al 15 dic 2026, y los resultados salen el 19 dic 2026. Tags: [Decided] · [Recommended] · [To validate]. Every pitch number comes from §10 with a source. §4 → vertical tasks · §6 → contract · §7 → spikes · §8 → acceptance.

**Mode: hackathon** (no marathon) [Decided] · **Cierre duro:** 2026-12-15 a las 23:59, hora de la Ciudad de México (UTC−6). Solo cuenta el sello de hora del Portal y no hay entregas tardías. La postulación y la entrega cierran a la misma hora [Decided].

**Bloqueadores del día 0** (detalle en §7):
1. La integración tiene que correr **en producción**. El acceso es gratis, pero se asigna por orden de llegada y no está garantizado antes del cierre, así que hay que pedirlo en la hora 0.
2. Dar de alta una cuenta CoDi propia con Banxico tarda 5 días hábiles. Hay que usar una cuenta ya activa o la cuenta de prueba de Pey.
3. Al cierre deben funcionar dos cosas: un video de 3 min o menos con un cobro CoDi real de punta a punta, y una Demo pública sin invitación.

---

## 0. Name and brand (fixed at T0)

Name: **PagaMX** [Decided] (en el PDF de la propuesta aparece como «Paga MX») · repo/domain: repo `pagamx` [Recommended] · dominio: el del hosting del demo, con HTTPS [To validate] · tagline: **Tu dinero, tu barrio, tu manera de pagar.** (8 palabras) [Decided].
Renaming after T−50% needs a human uak decision.

Límite de las reglas [Decided]: ni el nombre, ni el logo, ni los textos pueden dar a entender que Pey, CoDi o Banco de México avalan el proyecto, porque eso descalifica.

Look:
- Capturas de la propuesta, que son el punto de partida del design lock [Decided]:
  - `docs/look/01-pantallas-comerciante.png`: las 4 pantallas Inicio, Nuevo cobro, QR de cobro y Confirmación.
  - `docs/look/02-qr-fisico.png`: el QR impreso de «Taquería Don Pepe».
  - `docs/look/03-resumen-ventas.png`.
  - `docs/look/04-estados-del-cobro.png`.
- 2–3 productos externos cuyo look quieran: [To validate]. El equipo agrega links o capturas.
- Brand color: `#087B58` [Decided, muestreado de los mockups]. Tokens tal como aparecen en la propuesta: texto `#252E29` · fondo `#F4F8F6` · borde `#D8E5DE` · Pendiente `#946716` · Pagado `#087B58` · Rechazado `#B0443C` · Expirado `#536760`.

Nombres alternativos de la propuesta. Se descartaron al fijar el nombre en T0 y nadie verificó si están libres como marca:

| Nombre | Eslogan |
|---|---|
| Paga MX (elegido, como PagaMX) | Tu dinero, tu barrio, tu manera de pagar. |
| PagaFácil MX | La tecnología al alcance de todos. |
| TianguisPay | El comercio de siempre, los pagos del futuro. |
| MiCambio | Pequeños pagos, grandes cambios. |
| SinCambio | Paga lo justo, paga sencillo. |
| PagaContigo | Pagos digitales para todas las generaciones. |
| MiTiendita | Digitalizando el comercio mexicano. |

Los tres pilares del pitch [Decided]: **Inclusión**, tecnología para todas las generaciones · **Confianza**, pagos verificables y seguros · **Digitalización**, modernización del comercio local.

## 1. One line

Este es el usuario: comerciantes de mercados y tianguis, pequeños negocios, trabajadores independientes y adultos mayores con poca experiencia tecnológica. Hoy viven del efectivo: el 85.2 % de los adultos paga principalmente en efectivo sus compras de hasta $500, y solo el 30.3 % de las personas de 75 años o más usa internet (§10). Con PagaMX pueden cobrar con un QR CoDi desde cualquier celular, sin terminal y sin instalar otra app, y **oír** la confirmación de un pago que la API ya verificó. La alternativa de hoy es aceptar transferencias «comprobadas» con capturas de pantalla que pueden estar manipuladas, o no aceptar pagos digitales.

Ventaja sobre otros equipos: los ganadores publicados del hackatón ya cubrieron varios frentes:
- cobros CoDi por WhatsApp (Varísimo)
- pedidos por voz o texto (Barrio)
- cobros para vendedores (Transfiereme)
- punto de venta para tienditas (Abarpay)
- herramientas para developers (Nonco)
- colectas entre amigos (Coperacha)

Ninguno de esos resúmenes habla de adultos mayores ni de la transición del efectivo [To validate revisando sus demos]. Ahí compite PagaMX, con cuatro cosas:
- un modo asistido;
- una voz que confirma el pago solo después de que lo verificó un webhook firmado, lo que corta los comprobantes falsos;
- un registro híbrido de efectivo y CoDi;
- práctica sin dinero real.

Barrio usa la voz para *pedir*, mientras que PagaMX la usa para *confirmar un pago verificado*.

## 2. Users

| Persona | Moment | Need | Flow step |
|---|---|---|---|
| Don José, vende frutas y verduras en un tianguis (persona de los mockups) | Hora pico; el cliente quiere pagar con el celular y no trae efectivo | Cobrar sin terminal bancaria y saber con certeza que le pagaron, sin leer pantallas pequeñas | 1–4, 6 |
| Don Pepe, dueño de una taquería (QR impreso, PDF p. 5), y en general tienditas, fondas, papelerías, estéticas y negocios familiares | Cierre del día | Ver en un solo lugar cuánto entró en efectivo y cuánto por CoDi | 5–6 |
| Adulto/a mayor con poca experiencia tecnológica, como comerciante o como comprador | Primera vez que cobra o paga con QR; miedo a fraudes, errores o perder el dinero | Botones grandes, textos sin jerga bancaria, voz, pocas opciones y práctica sin dinero real | 1–4 (más el modo práctica, P1) |
| Trabajador independiente: vendedor ambulante, plomero, electricista u otro prestador de servicios | Termina un servicio en casa del cliente | Cobrar el monto exacto en el momento, sin terminal | 2–4 |
| Comprador con una app bancaria compatible con CoDi | Frente al QR del puesto | Saber cómo pagar desde su banco y comprobar el destinatario y el monto antes de autorizar | 3 |

## 3. Demo case

**«Frutas y verduras Don José» cobra $85.00 con un QR CoDi dinámico, y su teléfono anuncia: «Has recibido un pago de 85 pesos. La operación fue exitosa».**

Es el caso publicado en la propuesta: los mockups de la p. 4 recorren Inicio → Nuevo cobro → QR de cobro → Confirmación. En el demo se hace como **cobro real en producción de Pey**, porque así lo exigen las reglas [Decided].

El resultado se conoce y se puede verificar. Llega un webhook `codi.qr.payment_received` con `transactionId`, `amount = 85` y `metadata.trackingKey`, la clave de rastreo SPEI, y esa clave se puede consultar en el CEP de Banxico [To validate].

Por qué este caso:
1. Recorre todo el flujo que piden las reglas: genera el cobro y luego reacciona al resultado.
2. Muestra en menos de 45 s los dos diferenciadores más fuertes: la protección contra capturas falsas y la confirmación por voz.
3. El monto es realista para compras de hasta $500, donde el 85.2 % de los adultos paga en efectivo (§10).
4. El dinero entra a la cuenta propia del equipo, así que no se pierde [Recommended]. Si solo hay cuenta de prueba de Pey, conviene cobrar $1.00, porque lo que entra ahí no se devuelve [Recommended].

Caso complementario, que sale de los datos de ejemplo: el resumen del día de la propuesta da un total de $2,450.00, con efectivo 60 % ($1,470), CoDi 40 % ($980), 32 ventas y 13 digitales. Son datos ficticios del PDF y siempre llevan la etiqueta «Datos de ejemplo».

## 4. Demo flow (6 steps or fewer, 3 min or less; each step = one vertical task)

| # | User does | Sees on screen | API | Prio |
|---|---|---|---|---|
| 1 | Don José abre PagaMX desde la pantalla de inicio del celular (PWA con la sesión de la cuenta demo ya iniciada) | «PagaMX · Bienvenido, Don José · ¿Qué deseas hacer?» con 3 botones grandes: **Cobrar**, **Registrar efectivo**, **Mis ventas** · enlace «Modo asistido» | `GET /api/me` (incluye registro e inicio de sesión: `POST /api/auth/registro`, `POST /api/auth/login`) | P0 |
| 2 | Toca **Cobrar**, teclea 8 y 5 en el teclado grande y toca **Generar QR** | «Total a cobrar **$85.00** MXN» · teclado con 0–9, punto y borrar · botón **Generar QR** · «Sin terminal bancaria» | `POST /api/cobros`; el servidor llama a Pey `POST /codi/qr` | P0 |
| 3 | Muestra el teléfono; el comprador escanea con su app bancaria, revisa nombre y monto, y autoriza | «Escanea para pagar · Frutas y verduras Don José · **$85.00**» + QR + «1. Abre tu aplicación bancaria. 2. Escanea con CoDi. 3. Verifica y confirma tu pago.» + «Esperando pago» (Pendiente) y vigencia restante | `GET /api/cobros/{id}` (consulta cada 2 s) | P0 |
| 4 | No toca nada: el pago llega | **Wow:** ✓ «¡Pago recibido! **$85.00** · Operación confirmada · Recibiste 85 pesos» + voz «Has recibido un pago de 85 pesos. La operación fue exitosa» + botón **Nuevo cobro** | `POST /api/webhooks/pey` (Pey → PagaMX, evento `codi.qr.payment_received` con firma válida) | P0 |
| 5 | Toca **Registrar efectivo**, teclea 40 y guarda | «Venta en efectivo registrada · $40.00» | `POST /api/ventas/efectivo` | P0 |
| 6 | Toca **Mis ventas** | Resumen del día: **$2,575.00** · Efectivo 58.6 % $1,510 · CoDi 41.4 % $1,065 · 34 ventas · 14 digitales (día de ejemplo etiquetado + los 2 movimientos en vivo) · historial con el estado de cada cobro: Pendiente / Pagado / Rechazado / Expirado | `GET /api/ventas?dia=hoy` | P0 |

Wow in one sentence: el celular de Don José dice en voz alta «Has recibido un pago de 85 pesos. La operación fue exitosa», y lo dice porque Pey confirmó el pago con un webhook firmado, no porque alguien enseñó una captura. · seconds until the wow: **unos 35 s** (meta: 45 s o menos; hay que medirlo en producción) [To validate].

Plan B for steps that need network, mic or camera. Los pasos 2–4 dependen de la red, de Pey, del banco y del webhook. La cámara es la del comprador, dentro de su app bancaria, y PagaMX no usa micrófono.
- El video de 3 min o menos se graba en producción en cuanto haya acceso; las reglas lo exigen de todos modos.
- El historial trae precargado un cobro real anterior en estado Pagado, con un botón «Repetir aviso» que vuelve a reproducir la voz.
- Si falla el render local del QR, se usa la imagen `qrImage` que entrega Pey.
- Si el dispositivo no tiene voz es-MX, suena un audio pregrabado y se muestran texto grande y vibración.
- La infraestructura de pruebas de CoDi de Pey solo corre en Android y puede tardar varios minutos, así que no sirve para el wow. Para el wow se usa producción.
- El jurado puede pedir una demo en vivo de hasta 20 min. Para eso hay que tener un segundo teléfono con una app bancaria con CoDi activo y saldo.

Guion del video, 3:00 como máximo [Recommended]:
- 0:00–0:40: pasos 1–4, con una frase de contexto en off; el wow cae alrededor de 0:35.
- 0:40–1:20: pasos 5–6.
- 1:20–2:10: modo asistido y modo práctica (si existen), y el porqué con las cifras de §10.
- 2:10–2:40: validación con usuarios, con resultados reales o diciendo que está pendiente.
- 2:40–3:00: cierre con la frase del pitch (Anexo A.13).

Fuera del video, en orden de prioridad (no son pasos del demo):
- **P1:**
  - **Modo práctica.** Es un cobro de mentira con el mismo flujo que el real. Nunca llama a Pey y va marcado «PRÁCTICA».
  - **Modo de aprendizaje financiero.** Son las 6 lecciones del Anexo A.5-E.
  - **Registro de efectivo sin internet.** Se guarda en IndexedDB y se sincroniza después sin duplicar, usando `client_uuid`.
  - **Botón «Cancelar cobro».** El cobro queda en estado Rechazado (ver §5).
  - **Pantalla encendida mientras se espera el pago**, con la Wake Lock API.
- **P2, la segunda etapa del PDF:**
  - tutorial interactivo para compradores, con instrucciones según su banco
  - QR físico reutilizable
  - asistente de IA
  - integración con Openpay
- **Después del hackatón, el plan negocio:** control de inventario, reportes avanzados, múltiples vendedores y exportación a Excel.

## 5. Technical core

Method: una máquina de estados del cobro que solo avanza con eventos verificados. Las referencias son la documentación de Pey y la especificación Standard Webhooks (§10).
1. **Crear.** `POST /codi/qr` con monto fijo, porque el QR dinámico reduce los errores al teclear montos y facilita la conciliación (PDF p. 6). Los campos son:
   - `concept` de 40 caracteres o menos (p. ej., «Frutas y verduras Don José»)
   - `numRef` como folio de 1 a 7 dígitos
   - `expiration` de 600 s [Recommended], con un mínimo de 360 s en Pey
   - `metadata.cobroId`

   Se guarda la relación entre el `id` que devuelve Pey (el IDC de Banxico) y el `cobroId`.
2. **Confirmar.** Un cobro solo pasa de PENDIENTE a PAGADO cuando se cumplen tres condiciones:
   - llega un webhook `codi.qr.payment_received` con firma Standard Webhooks válida;
   - su `codiQrId` coincide con el del cobro;
   - su `amount` es igual al monto del cobro.

   La firma se verifica sobre el **cuerpo crudo** de la petición con el secreto `whsec_…`; los nombres exactos de los encabezados y la tolerancia de tiempo están [To validate].
3. **Idempotencia.** `webhook-id` y `transactionId` son UNIQUE en la base de datos. Si Pey reenvía un evento, se responde 2xx y no pasa nada más.
4. **Varios pagos en un mismo QR.** Un QR vigente puede pagarse más de una vez, y cada `transactionId` cuenta como una venta.
   - Si llega otro pago sobre un cobro ya PAGADO, se registra como «pago adicional», se avisa al comerciante y se marca para conciliar.
   - El resumen compara la suma de los pagos contra el monto esperado.
5. **Expirar.** Un cobro queda EXPIRADO cuando no tiene pago y ya pasó `creado_en + expiration`; esto se calcula al leer, sin cron. Si después llega un pago tardío, se registra y se marca para revisión.
6. **Rechazado.** [To validate] Pey no documenta ningún evento de rechazo para QR. En el MVP, «Rechazado (No se completó el pago)» significa que el comerciante canceló el cobro antes de que se pagara [Recommended].
7. **Respaldo.** Si el webhook tarda, se consulta `GET /transaction/{transactionId}`, que devuelve `PENDING` o `PAID`, o el endpoint «Get CoDi QR Transactions» [To validate].

The LLM does not produce the key number: el monto y el estado «Pagado» salen solo del webhook firmado de Pey, o de la API de Pey como respaldo. Nunca salen de un LLM ni de lo que enseña el comprador.
- La voz es una plantilla fija: «Has recibido un pago de {monto} pesos. La operación fue exitosa.» Con centavos dice «85 pesos con 50 centavos».
- Los totales y los porcentajes del resumen son sumas SQL exactas en centavos.
- El asistente de IA (P2) solo explica. Nunca ve credenciales bancarias, nunca autoriza operaciones y nunca dice si un pago llegó.

Honest validation: no hay modelo ni dataset, así que no aplica top-k. La validación tiene dos partes.
- **Técnica.** La suite de pruebas usa payloads reales copiados de «Webhook Logs» en el portal de Pey. Las métricas son:
  - cuántas ventas duplicadas aparecen al reenviar N veces el mismo evento (la meta es 0);
  - qué porcentaje de firmas alteradas se rechaza (la meta es 100 %);
  - si la transición a EXPIRADO funciona bien;
  - la latencia p95 entre el webhook y la pantalla.

  Las cifras se reportan tal cual en las instrucciones de prueba de la entrega.
- **Con usuarios (de la propuesta).** Una prueba con 5 pequeños comerciantes y 5 adultos mayores, solo si tienen tiempo y dan su consentimiento. Mide cuatro cosas:
  - el tiempo para hacer un cobro;
  - cuántas personas lo logran sin ayuda;
  - cuántos errores cometen;
  - cuánta confianza les da la confirmación auditiva, en una escala de 1 a 5.

  Se reporta una tabla cruda con n = 10, sin extrapolar. Si no se alcanza a hacer antes del cierre, se dice así. Nunca se inventan métricas ni testimonios: las reglas descalifican la información falsa.

Stack:
- PWA hecha con React, JavaScript y CSS [Decided, viene del PDF].
- Backend REST en Node.js con TypeScript [Recommended]: un solo lenguaje de punta a punta con cerca de 1 día al cierre. Spring Boot queda si el equipo lo domina mejor [To validate].
  - El PDF permite cualquiera de los dos y sugiere usar el lenguaje que mejor domine el equipo.
- PostgreSQL, vía Supabase [Recommended].
- Webhooks, Web Speech API y GitHub.
- Hosting con HTTPS público para la Demo y el webhook [To validate]; en local se puede usar un túnel.
- Montos guardados como enteros en centavos.
- El «día» se cuenta en la zona horaria America/Mexico_City.

Seguridad mínima [Recommended]:
- La API key de Pey y el secreto `whsec_` viven solo en el servidor, como variables de entorno, nunca en la PWA ni en el repo.
- El PIN se guarda con hash (argon2id o bcrypt) y hay límite de intentos.
- Cada comercio tiene un límite de cobros por minuto, para no provocar el 429 de Pey y evitar abusos del demo público.
- Todo va por HTTPS y CORS solo acepta el dominio del demo.

## 6. Data (contract in app/schemas/)

| Entity | Key fields | Source (license) |
|---|---|---|
| `Comercio` | `id` uuid · `nombre_negocio` («Frutas y verduras Don José») · `nombre_contacto` («Don José») · `telefono` · `pin_hash` · `giro` · `modo_asistido` bool (por defecto `true`) · `pey_bank_account_id` ULID opcional (cuenta CoDi en estado `ACTIVE`) · `creado_en` | Captura del usuario con su consentimiento y aviso de privacidad (LFPDPPP) |
| `Cobro` | `id` uuid · `comercio_id` · `monto_centavos` int > 0 · `concepto` (40 caracteres o menos) · `num_ref` (`^[0-9]{1,7}$`) · `pey_qr_id` (IDC de Banxico) · `qr_string` · `expiration_s` (360 o más) · `expira_en` · `estado` ∈ {PENDIENTE, PAGADO, RECHAZADO, EXPIRADO} · `creado_en` · `pagado_en` | Pey `POST /codi/qr` (términos de Pey) |
| `PagoCodi` | `transaction_id` ULID UNIQUE · `cobro_id` · `pey_qr_id` (`codiQrId`) · `monto_centavos` · `date_paid` · `num_ref` · `tracking_key` · `bank_code` · `es_adicional` bool · `recibido_en` | Webhook `codi.qr.payment_received` (términos de Pey). La CLABE completa del pagador no se guarda [Recommended] |
| `EventoWebhook` | `webhook_id` UNIQUE · `tipo` · `firma_valida` · `payload` jsonb sin datos sensibles · `recibido_en` · `procesado_en` | Pey (Standard Webhooks) |
| `Venta` | `id` uuid · `comercio_id` · `metodo` ∈ {EFECTIVO, CODI} · `monto_centavos` · `cobro_id` opcional · `transaction_id` opcional · `client_uuid` UNIQUE (para sincronizar sin internet) · `registrada_en` · `origen` ∈ {app, offline_sync, demo_data} | Captura del usuario (efectivo) o se deriva de `PagoCodi` |
| `ResumenDia` (vista) | `fecha` · `total` · `efectivo` · `codi` · `pct_efectivo` · `pct_codi` (1 decimal; los dos suman 100) · `num_ventas` · `num_digitales` | Derivado con SQL |
| `Leccion` (P1) | `id` · `titulo` · `pasos[]` · `sin_dinero_real = true` | Contenido propio con los 6 temas del Anexo A.5-E |
| `demo_data` | Día de ejemplo: total $2,450.00 · efectivo $1,470 (60 %) · CoDi $980 (40 %) · 32 ventas · 13 digitales | Ficticio (PDF p. 7), con la etiqueta «Datos de ejemplo» |

## 7. AI and external APIs (each = a 30-min spike + a recorded fallback)

| Use | Model/API [To validate] | Key owner | Fallback |
|---|---|---|---|
| Crear el cobro QR CoDi | Pey `POST https://api.pey.mx/codi/qr` con `Authorization: Bearer <API key>`. Cuerpo: `amount` en MXN (obligatorio; `0` deja el monto abierto), `concept` (40 caracteres o menos), `numRef` (1 a 7 dígitos), `expiration` en segundos (`0` = nunca vence; mínimo 360), `generateImage`, `bankAccountId`, `metadata`. Respuesta `201`: `id` (IDC), `qrString`, `qrImage`. Errores: 400, 429 (`CALL_LIMIT_REACHED`), 500, 503 | Integrante 3 (backend e integración) | Respuesta real guardada como fixture + video grabado del cobro en producción |
| Confirmar el pago | Webhook `codi.qr.payment_received` con los campos `transactionId`, `codiQrId`, `amount`, `datePaid`, `numRef`, `concept` y `metadata.trackingKey`. Va firmado con Standard Webhooks y `webhook-id` sirve como llave de idempotencia. La firma se verifica con el **cuerpo crudo**. El secreto se muestra una sola vez y se puede rotar. Hay un webhook por API key y hace falta una URL HTTPS pública | Integrante 3 | Payloads reales de «Webhook Logs» como fixtures + consulta `GET /transaction/{id}` |
| Cuenta CoDi que recibe el dinero | En el portal de Pey: cuenta de pago tipo `codi`, cuya alta con Banxico tarda 5 días hábiles. La otra opción es la cuenta de prueba de Pey, CLABE `012180015826225713`, que se activa al instante, pero lo que se le paga no se devuelve. Hay que confirmar con los organizadores que se puede usar en el demo | Integrante 1 / Representante (adulto titular de las credenciales; las reglas no dejan que un menor las tenga) | Cuenta de prueba de Pey + montos de $0.01 a $1.00 |
| Ambiente de Pey | Pey menciona claves *test* y *live*, pero el OpenAPI solo lista `https://api.pey.mx` y anuncia que el entorno de pruebas dedicado llegará «pronto». Las pruebas de CoDi corren solo en Android y pueden tardar minutos | Integrante 4 (seguridad y despliegue) | Probar en producción con $0.01, como recomienda Pey |
| Acceso a producción del hackatón | Se pide en el Portal; es gratis, por orden de llegada y no está garantizado antes del cierre | Integrante 1 / Representante | **Ninguno sirve para ser evaluado**, porque una simulación no cumple. Hay que pedirlo en la hora 0 |
| Voz de confirmación | Web Speech API `speechSynthesis` con `lang = "es-MX"`; si no hay, cualquier voz `es-*`. El audio se desbloquea con el toque de «Generar QR» | Integrante 2 (frontend accesible) | Audio pregrabado + texto gigante + vibración |
| Dibujar el QR | Librería de QR en el cliente, a partir de `qrString` | Integrante 2 | `generateImage: true` → `qrImage` (PNG en base64) de Pey |
| (P2) Asistente de IA que explica los pagos por voz | Modelo por definir; fuera del MVP | — | Lecciones estáticas del modo de aprendizaje |
| (P2) Openpay | https://www.openpay.mx/documentacion; fuera del MVP | — | — |

## 8. Rubric → evidence

Cada criterio se califica de 1 a 10 y la nota final es un promedio ponderado (reglas, §11.2).

| Official criterion | Weight | Step/artifact that proves it |
|---|---|---|
| Uso de CoDi y de la API de pey: el cobro es real, funciona, es claro para quien paga y aprovecha CoDi (sin comisión, instantáneo, QR, push o link) | 30 % | Pasos 2–4 en producción dentro del video de 3 min o menos, del cobro generado a la reacción del sistema · QR con el nombre del negocio, el monto y los 3 pasos para pagar · descripción de 500 palabras o menos que explica el uso de la API · voz y pantalla que solo se disparan con un webhook firmado |
| Impacto y relevancia: quién se beneficia y cuánto | 25 % | Personas de §2 · cifras de §10 (85.2 %, 55.1 %, 30.3 %, 38 %) · resultados reales de la prueba con 5 comerciantes y 5 adultos mayores, o la aclaración de que no se alcanzó · pasos 5–6, que muestran el paso del efectivo a lo digital |
| Ejecución técnica: calidad, robustez y seguridad de lo hecho en el periodo | 15 % | Pruebas primero (Test-First) y CI en verde · firma verificada, idempotencia y expiración (§5) · secretos fuera del repo y del bundle · PIN con hash · Demo pública estable al cierre |
| Experiencia y diseño: fácil, claro y agradable, incluido el paso de pago | 15 % | Modo asistido: botones grandes de alto contraste, textos sin jerga, voz y pocas opciones · wow en 45 s o menos · reporte de accesibilidad (A9) |
| Originalidad frente a lo que ya existe en México | 15 % | Comparación con los ganadores previos (§1) · confirmación auditiva verificada contra comprobantes falsos · registro híbrido · modo práctica sin dinero real |

Desempates oficiales: primero gana el mayor puntaje en CoDi y API, y luego el mayor impacto. Por eso la prioridad es que los pasos 2–4 funcionen perfecto y que exista la prueba con usuarios.

Entregables obligatorios. Si falta uno, o si el Demo o el video no funcionan al cierre, el proyecto no se evalúa [Decided]:
- Nombre y descripción de 500 palabras o menos que diga explícitamente cómo se usa la API de pey.
- Demo pública accesible sin invitación, más credenciales de prueba, porque hay login.
- Video de 3 min o menos con el flujo CoDi completo; no hace falta calidad profesional.
- Declaración de los componentes previos y de terceros, o de que no hay.
- Instrucciones de prueba de 1000 palabras o menos.
- Lista final de integrantes, igual a la del Portal.
- Opcionales: pitch deck, sitio, métricas de uso y testimonios, siempre reales y con link público o credenciales.
- La descripción, el video y las instrucciones van en español (o en inglés).
- Repo opcional: puede ser público o privado con lectura para la cuenta del Portal [Recommended: público].
- Tras el cierre, el contenido se congela y la URL del demo no debe cambiar mucho.
- La Demo, el video y el repo tienen que seguir accesibles al menos hasta los resultados; se recomienda hasta el 2027-01-31.
- El Representante debe responder si el jurado pide una demo en vivo (hasta 20 min) o una verificación (en 48 h).

Criterios de aceptación técnicos (cada uno es una prueba) [Recommended]:
- **A1** Un webhook con firma inválida se rechaza con 4xx y no cambia nada.
- **A2** Un webhook válido recibe 2xx en menos de 1 s; el cobro pasa a Pagado y se crea exactamente 1 venta CoDi.
- **A3** Si el mismo evento se entrega 2 veces o más (mismo `webhook-id` o `transactionId`), sigue habiendo 1 sola venta.
- **A4** Un segundo pago sobre el mismo QR vigente crea una venta adicional, marcada «pago adicional», y dispara un aviso.
- **A5** Si no hay pago cuando se cumple `expiration`, el cobro pasa a Expirado.
- **A6** La pantalla cambia a «¡Pago recibido!» en 3 s o menos después del webhook (p95) y la voz dice el monto exacto.
- **A7** El resumen del día suma exacto en centavos por método; los porcentajes van redondeados a 1 decimal y suman 100.
- **A8** La API key y el secreto `whsec_` nunca aparecen en el bundle ni en el repo; un escaneo en CI lo comprueba.
- **A9** Lighthouse en móvil da Accesibilidad de 95 o más, JS inicial de 200 KB gz o menos y LCP de 2.5 s o menos; es una app ligera pensada para teléfonos de gama baja.
- **A10** La cobertura de pruebas es del 80 % o más en dominio y servicios.
- **A11** El modo práctica nunca llama a Pey; se prueba con la red bloqueada.

## 9. Scope

Out [Decided]:
- La segunda etapa del PDF: tutorial interactivo para compradores, QR físico reutilizable, asistente de IA e integración con Openpay.
- El plan negocio: control de inventario, reportes avanzados, múltiples vendedores y exportación a Excel.
- Cobros por push o por link de pago.
- Cambiar la interfaz de los bancos, que no es posible: la autorización siempre ocurre en la app bancaria.
- Guardar o custodiar dinero.
- Cobrar por usar CoDi.
- Los bounties de Shopify y WordPress, que exigen AWS CDK, Lambda en Python y DynamoDB, y ceder la propiedad intelectual de lo entregado.

Simulated with demo_data:
- El día de ejemplo del resumen (PDF p. 7: $2,450.00, 60/40, 32 ventas, 13 digitales), siempre con la etiqueta «Datos de ejemplo».
- El modo práctica (P1).
- El cobro CoDi **nunca** se simula: las reglas no aceptan una integración decorativa, simulada o solo prometida.

UI language: español de México, con frases cortas y sin términos bancarios complicados; la voz es es-MX [Decided].

Ethics/data:
- Las pruebas con usuarios solo se hacen si las personas tienen tiempo y dan su consentimiento informado.
- Los resultados que se reportan son reales: no se inventan métricas ni testimonios, porque la información falsa descalifica.
- Datos personales: los mínimos posibles y cifrados; hay aviso de privacidad (LFPDPPP).
- Nunca se piden ni se tocan credenciales bancarias, y el asistente de IA (P2) solo explica, no autoriza.
- PagaMX gestiona los cobros, pero no guarda ni custodia el dinero: cada pago va directo a la cuenta del vendedor.
- Nada de cuentas concentradoras, reventa de acceso a la API, cobros masivos no solicitados ni engaños al pagador; todo eso está prohibido por las reglas.
- El efectivo sigue siendo una opción y nadie está obligado a cobrar en digital.
- No se promete digitalizar a toda la población solo con códigos QR, y las limitaciones se dicen (Anexo A.6).
- Los cobros con dinero real son responsabilidad del equipo: se usan montos pequeños o la cuenta propia.

## 10. Citable facts (verified on 2026-12-14)

| Fact | Source URL |
|---|---|
| El 85.2 % de la población adulta usa principalmente efectivo en compras de hasta $500 (en 2021 era el 90.1 %). En compras de más de $500, la cifra es 73.5 %. Fuente: ENIF 2024, de INEGI | Fuente primaria: https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/enif/ENIF2024_CP.pdf · cifra confirmada en https://www.xataka.com.mx/otros-1/crecen-pagos-digitales-85-compras-menores-a-500-pesos-mexico-siguen-efectivo |
| La tasa de informalidad laboral fue de 55.1 % en el segundo trimestre de 2026 (54.8 % un año antes), con 33.1 millones de personas | https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/enoe/enoe2026_08.pdf · (33.1 M) https://www.unotv.com/negocios/inegi-informalidad-laboral-33-1-millones-trabajadores-mexico-quienes-son-informales/ |
| El 30.3 % de las personas de 75 años o más usó internet en 2025 (3.0 % en 2015); entre los 65 y los 74 años, el 57.8 %. Fuente: ENDUTIH 2025 | https://www.xataka.com.mx/telecomunicaciones/mexico-alcanza-record-historico-86-poblacion-usa-internet-reto-aprovechar-mejor-conexion · https://expansion.mx/tecnologia/2026/07/14/abuelos-digitales-inclusion-o-edadismo |
| El 38 % de las personas había oído hablar de CoDi (ENIF 2024, citada por un reporte de Worldpay). Solo hay fuente secundaria; hay que conseguir el tabulado de INEGI antes de ponerla en grande [To validate] | https://www.publimetro.com.mx/noticias/2025/07/25/dinero-movil-codi-ni-los-conocen-mexicanos-son-fieles-al-billete/ |
| Los bancos tenían hasta el 14 dic 2026 para homologar la experiencia de transferencias desde el celular, incluido CoDi. Son reglas de Banxico publicadas en el DOF el 17 jun 2026 | https://sidof.segob.gob.mx/notas/docFuente/5790862 · https://www.bloomberglinea.com/latinoamerica/mexico/banxico-emite-medidas-para-simplificar-pagos-digitales-y-ampliar-limite-en-cuentas-sin-registro-ante-el-sat/ |
| CoDi cobra y paga al instante entre cuentas, con 0 % de comisión por transacción (según los organizadores del hackatón) | https://hackatonmexico.com/ |
| En Pey, un QR CoDi puede pagarse más de una vez mientras siga vigente, y cada pago llega con su propio `transactionId` | https://docs.pey.mx/docs/webhooks/codi/qr/ |
| En Pey, `expiration` va en segundos con mínimo de 360, `numRef` tiene de 1 a 7 dígitos y `concept` 40 caracteres o menos | https://docs.pey.mx/openapi.json |
| En Pey, registrar una cuenta CoDi con Banxico tarda 5 días hábiles y la cuenta de prueba se activa de inmediato. Pey recomienda probar en producción con montos como $0.01 | https://docs.pey.mx/docs/tutorials/getting-started/create-an-api-key/ |
| Pey firma sus webhooks con Standard Webhooks y usa `webhook-id` como llave de idempotencia | https://docs.pey.mx/docs/webhooks/introduction/ · https://www.standardwebhooks.com/ |
| Reglas del hackatón: el cierre es el 15 dic 2026 a las 23:59 (hora de CDMX), la integración real en producción es obligatoria y los criterios pesan 30/25/15/15/15 | https://hackatonmexico.com/reglas |
| Ganadores previos, útiles para diferenciarse: Varísimo, Barrio, Transfiereme, Abarpay, Nonco y Coperacha | https://hackatonmexico.com/ |

---

## Anexo A — La propuesta completa (fuente: PDF «Paga MX · Propuesta de hackatón», 18 páginas)

> Este anexo es contexto y no genera tareas: el alcance lo deciden §4 y §9. Las imágenes del PDF están en `docs/look/` y en `docs/arquitectura.png`.

### A.0 Origen e introducción
- Portada del PDF: «Propuesta de proyecto / Hackatón 2026 · Paga MX (nombre provisional) · Tu dinero, tu barrio, tu manera de pagar. Plataforma de cobros digitales mediante códigos QR, diseñada para pequeños comerciantes, trabajadores independientes, adultos mayores y personas con poca experiencia tecnológica.»
- La idea es de **Ángel**. Según la propuesta, tiene mucho potencial para un hackatón porque no busca solo hacer otra app de pagos: quiere resolver un problema de **inclusión financiera, adaptación tecnológica y digitalización del comercio mexicano**.
- La clave es no copiar tal cual lo que pasa en China con Alipay y WeChat Pay, sino **adaptar ese modelo** a las condiciones económicas, sociales y culturales de México. Allá el código QR ya forma parte de los establecimientos.
- El evento es el Hackatón México 2026, organizado por Pey, SpaceXAI y AI Builders México, para crear nuevas experiencias de pago con CoDi. La API que piden es la de **Pey, no la de Openpay**, aunque las dos ofrecen soluciones con CoDi. Esto quedó confirmado con la página del evento el 2026-12-14 [Decided].
- Los ganadores de los encuentros presenciales ya hicieron cobros por WhatsApp, puntos de venta para tienditas y pagos para pequeños vendedores. Por eso la propuesta se enfoca en algo más diferenciador: **la transición del efectivo al dinero digital con una experiencia de pago accesible para cualquier generación**.
- La nota original decía que el evento, sus fechas y reglas debían confirmarse antes de inscribirse. Ya están confirmados (Anexo B).

### A.1 Problemática que buscamos resolver (PDF §1)
México ya tiene infraestructura para hacer pagos digitales. Pero tener la tecnología disponible no significa que toda la población sepa usarla, confíe en ella o tenga acceso a ella.

Los datos que respaldan el planteamiento (verificados en §10):
- el 85.2 % de los adultos usa principalmente efectivo en compras de hasta $500 (ENIF 2024);
- la tasa de informalidad laboral es de 55.1 % (INEGI, segundo trimestre de 2026);
- el 38 % de la población adulta conocía CoDi en 2024 (ENIF 2024);
- el 30.3 % de las personas de 75 años o más usaba internet (ENDUTIH 2025).

Fuentes originales: INEGI, CNBV, ENIF, ENOE y ENDUTIH.

Seis barreras principales:

| Problemática | Consecuencia |
|---|---|
| Dependencia del efectivo | Dificultad para adoptar otros medios de pago. |
| Comercio informal | Pocos incentivos o recursos para incorporar sistemas de cobro. |
| Brecha generacional | Dificultad para usar aplicaciones bancarias. |
| Desconfianza tecnológica | Miedo a fraudes, errores o pérdida del dinero. |
| Falta de educación financiera | Desconocimiento de las herramientas disponibles. |
| Acceso limitado a internet y servicios bancarios | Exclusión de una parte de la población. |

El problema, tal como se presentaría al jurado: **«México no necesita inventar otra infraestructura de pagos digitales; necesita facilitar el acceso a la que ya existe.»**

### A.2 Objetivo general (PDF §2)
Desarrollar una plataforma de pagos digitales accesible, intuitiva y segura, basada en códigos QR y en la infraestructura de CoDi. Debe facilitar que pequeños comerciantes y consumidores mexicanos adopten los medios de pago electrónicos, reducir las barreras tecnológicas y promover la inclusión financiera.

### A.3 Público objetivo (PDF §3)
1. **Comerciantes de mercados y tianguis.** Venden frutas, verduras, alimentos, ropa y otros productos, casi siempre sin terminal bancaria.
2. **Adultos mayores.** Necesitan una experiencia tecnológica simplificada y acompañamiento para aprender a pagar en digital.
3. **Pequeños negocios.** Tienditas, fondas, papelerías, estéticas y negocios familiares.
4. **Trabajadores independientes.** Vendedores ambulantes, plomeros, electricistas y otros prestadores de servicios.

### A.4 Cómo funcionaría (PDF §4) y la interfaz del comerciante (PDF p. 4)
- Es una aplicación web que funciona desde cualquier teléfono compatible. Para empezar a cobrar no hace falta instalar otra app de PagaMX.
- El comerciante solo ingresa el monto de la venta, genera el código QR y espera la confirmación. El comprador autoriza la operación desde su app bancaria compatible con CoDi.
- Pantallas conceptuales del flujo de cobro, con un QR ilustrativo que no es válido (`docs/look/01-pantallas-comerciante.png`):
  1. **Inicio:** «Paga MX · Bienvenido, Don José · ¿Qué deseas hacer?», con los botones Cobrar, Registrar efectivo y Mis ventas, y el enlace «Modo asistido».
  2. **Nuevo cobro:** «Total a cobrar $85.00 MXN», un teclado numérico (1–9, punto, 0 y ←), el botón «Generar QR» y el texto «Sin terminal bancaria».
  3. **QR de cobro:** «Escanea para pagar · Frutas y verduras Don José · $85.00», el QR y el texto «Esperando pago».
  4. **Confirmación:** una palomita, «¡Pago recibido! · $85.00 · Operación confirmada · Recibiste 85 pesos» y el botón «Nuevo cobro».

### A.5 Funcionalidades que harían diferente al proyecto (PDF §5)

**A. Modo adulto mayor y accesibilidad.** Sería una de las principales innovaciones del proyecto.
- Botones grandes y de alto contraste.
- Textos sencillos, sin términos bancarios complicados.
- Instrucciones por voz.
- Confirmaciones visuales y auditivas.
- Una interfaz con pocas opciones.
- Tutoriales interactivos para aprender a usar CoDi.
- Un modo de práctica que no usa dinero real.

Por ejemplo, cuando el comerciante recibe un pago, su teléfono reproduce automáticamente: **«Has recibido un pago de 85 pesos. La operación fue exitosa».** Así, una persona con poca experiencia tecnológica puede saber si de verdad recibió su dinero.

A los compradores se les darían instrucciones adaptadas a su banco para hacer el pago. La autorización sigue ocurriendo en la app bancaria, porque no se pueden modificar las interfaces de todos los bancos.

**B. QR físico para cada negocio.** Cada comerciante podría tener un código QR impreso en su local y así no tendría que generar uno nuevo para cada venta, si usa un QR reutilizable compatible. Esto replica parte de la experiencia de China, donde el QR forma parte de los establecimientos.
- Diseño conceptual, con un QR que no funciona (`docs/look/02-qr-fisico.png`): «Paga MX · COMERCIO PARTICIPANTE · Taquería Don Pepe · ¡Aquí puedes pagar con QR! 1. Abre tu aplicación bancaria. 2. Escanea con CoDi. 3. Verifica y confirma tu pago.»
- Para el prototipo se priorizan **los QR dinámicos con monto definido**, porque reducen los errores al teclear cantidades y facilitan la conciliación de las ventas.

**C. Transición del efectivo al dinero digital.** No se intenta eliminar el efectivo de inmediato, porque sería contraproducente para el mercado mexicano. La app registra tanto los pagos en efectivo como los pagos con CoDi, para que los comerciantes se acostumbren poco a poco a cobrar en digital sin cambiar del todo su forma de trabajar.
- «Ejemplo de resumen de ventas», con datos ficticios (`docs/look/03-resumen-ventas.png`): **$2,450.00** · Efectivo · 60 % $1,470 · CoDi · 40 % $980 · Ventas realizadas 32 · Ventas digitales 13. Debajo va una barra gris (efectivo) y verde (CoDi).
- Así el comerciante también gana una herramienta para administrar su negocio, aunque todavía reciba la mayoría de sus ingresos en efectivo.

**D. Protección contra comprobantes falsos.** Con las transferencias tradicionales, algunos vendedores confían en capturas de pantalla que pueden estar manipuladas. PagaMX valida automáticamente el estado de la operación con la API, así que el comerciante no tiene que confiar solo en lo que le enseña el comprador (`docs/look/04-estados-del-cobro.png`).

| Estado | Significado |
|---|---|
| Pendiente | Todavía no se confirma el pago. |
| Pagado | La API confirmó la operación. |
| Rechazado | No se completó el pago. |
| Expirado | El cobro perdió su vigencia. |

**E. Modo de aprendizaje financiero.** Un espacio donde las personas puedan practicar:
- cómo escanear un código QR;
- cómo comprobar el nombre del destinatario;
- cómo verificar el monto antes de pagar;
- cómo reconocer una operación exitosa;
- cómo prevenir fraudes;
- cómo activar CoDi con su banco.

Este apartado es especialmente útil para mostrarle al jurado el impacto social del proyecto. Más adelante se podría agregar un **asistente de inteligencia artificial** que explique por voz cómo usar los pagos digitales, sin acceder a credenciales bancarias ni autorizar operaciones.

### A.6 Cómo se resolverían los retos de México (PDF §6)

| Reto | Solución propuesta | Limitación |
|---|---|---|
| Preferencia por el efectivo | Sistema híbrido de registro de ventas. | La adopción será gradual. |
| Desconocimiento tecnológico | Interfaz accesible y aprendizaje guiado. | También depende de qué tan fácil sea cada banco. |
| Comercio informal | Herramientas sencillas que no requieren comprar terminales. | Hay que cumplir los requisitos bancarios y fiscales aplicables. |
| Desconfianza | Confirmación inmediata del pago desde el sistema. | Requiere conexión y confirmación bancaria. |
| Falta de internet | Aplicación ligera y registro local de ventas en efectivo. | Los pagos digitales necesitan conexión para confirmarse. |
| Personas no bancarizadas | Orientación para acceder a servicios financieros. | CoDi requiere una cuenta compatible. |
| Resistencia al cambio | Conservar el efectivo como alternativa. | No se obliga a nadie a usar pagos digitales. |

Es importante reconocer estas limitaciones: **no debemos prometer que podemos digitalizar a toda la población solo con códigos QR.**

### A.7 Arquitectura tecnológica (PDF §7)
Arquitectura lógica propuesta (`docs/arquitectura.png`). **PagaMX gestiona los cobros, pero no almacena ni custodia el dinero.**

```mermaid
flowchart LR
  C[Comerciante] --> PWA[PagaMX PWA<br/>React / JavaScript]
  B[Comprador] --> APP[App bancaria<br/>Autoriza el pago]
  PWA -- QR --> APP
  PWA --> API[Backend REST<br/>Spring Boot / Node.js]
  API --> DB[(Base de datos<br/>PostgreSQL)]
  API --> PEY[API de Pey]
  PEY -- Webhook --> API
  PEY --> CODI[CoDi / SPEI<br/>Banco de México]
  APP --> CODI
  CODI --> CTA[Cuenta del vendedor]
```

Componentes tecnológicos sugeridos:

| Componente | Tecnología sugerida |
|---|---|
| Frontend | React, JavaScript y CSS |
| Backend | Java con Spring Boot o Node.js |
| Base de datos | PostgreSQL o Supabase |
| Integración financiera | API REST de Pey y CoDi |
| Confirmación de pagos | Webhooks |
| Accesibilidad por voz | Web Speech API |
| Control de versiones | GitHub |
| Aplicación multiplataforma | PWA |

Como Ángel está retomando Java, Spring Boot podría ser una buena oportunidad para que participe en el backend. Aun así, para el hackatón conviene priorizar el lenguaje que mejor domine el equipo, por el poco tiempo disponible (la decisión está en §5).

La integración real con la API de Pey cubre lo que la propuesta necesita. Todo esto se verificó el 2026-12-14:
- `POST /codi/qr` genera un cobro con QR;
- el QR puede tener monto definido o abierto (`amount: 0`);
- la vigencia del código se puede configurar (`expiration`, en segundos, con mínimo de 360);
- el evento `codi.qr.payment_received` avisa que llegó un pago;
- las firmas de los webhooks se pueden validar con Standard Webhooks.

Un QR puede recibir más de un pago mientras siga vigente, así que hay que controlar los pagos duplicados y conciliarlos bien (§5).

Recursos (links del PDF):
- Documentación de la API de Pey: https://docs.pey.mx/
- Tutorial para generar un QR CoDi: https://docs.pey.mx/docs/tutorials/use-cases/display-codi-qr/
- Configuración de webhooks: https://docs.pey.mx/docs/tutorials/getting-started/set-up-webhooks/
- Documentación de Openpay: https://www.openpay.mx/documentacion
- Portal del hackatón: https://pey.build/

Recursos agregados al verificar:
- Referencia de crear QR: https://docs.pey.mx/docs/api/create-qr/
- OpenAPI: https://docs.pey.mx/openapi.json
- Webhooks, introducción: https://docs.pey.mx/docs/webhooks/introduction/
- Webhook de QR CoDi: https://docs.pey.mx/docs/webhooks/codi/qr/
- Crear una API key: https://docs.pey.mx/docs/tutorials/getting-started/create-an-api-key/
- Configurar CoDi para pruebas: https://docs.pey.mx/docs/tutorials/getting-started/configure-codi-for-testing/
- Especificación Standard Webhooks: https://www.standardwebhooks.com/

### A.8 Alcance del prototipo, el MVP (PDF §8)
Un error que hay que evitar es querer hacer demasiadas funcionalidades desde el principio. **El MVP debe demostrar que una persona con poca experiencia tecnológica puede cobrar en digital y comprobar que recibió su dinero.**

Checklist de desarrollo.

Primera versión, que es la base de §4:
- [ ] Registro e inicio de sesión del comerciante
- [ ] Generación de cobro con QR
- [ ] Integración funcional con CoDi y Pey
- [ ] Confirmación automática de pagos
- [ ] Aviso de pago por voz
- [ ] Interfaz accesible con botones grandes
- [ ] Registro manual de ventas en efectivo
- [ ] Historial de ventas

Segunda etapa, fuera de alcance según §9:
- [ ] Tutorial interactivo para compradores
- [ ] QR físico reutilizable
- [ ] Asistente de inteligencia artificial
- [ ] Integración adicional con Openpay

**Importante:** las reglas del Hackatón México exigen una integración funcional en ambiente productivo. Una simulación no basta, y nadie garantiza la autorización para producción antes del cierre. Por eso hay que pedir las credenciales desde el primer día (confirmado en las reglas, Anexo B).

### A.9 Reparto de actividades del equipo (PDF §9)
Suponiendo que son cinco integrantes [To validate: nombres y usuarios de GitHub]:

| Integrante | Responsabilidad |
|---|---|
| Integrante 1 | Líder de proyecto, requerimientos y seguimiento (Ángel [Recommended]). |
| Integrante 2 | Frontend y diseño de interfaces accesibles. |
| Integrante 3 | Backend e integración con la API. |
| Integrante 4 | Base de datos, seguridad y despliegue. |
| Integrante 5 | Pruebas, investigación de usuarios y presentación. |

Ángel tiene experiencia en soporte técnico, documentación, capacitación de usuarios e implementación de soluciones tecnológicas. Por eso puede aportar mucho como **líder de proyecto y responsable funcional**, y también participar en el desarrollo y en las pruebas. Además, sería el Representante ante el Portal [Recommended]. *No hace falta ser el mejor programador del equipo para aportar una buena solución tecnológica.*

### A.10 Modelo de negocio (PDF §10)
Si después del hackatón el equipo decide seguir y convertir el proyecto en empresa, podría usar un modelo freemium:

| Plan básico: $0 MXN al mes | Plan negocio: $99 MXN al mes |
|---|---|
| ✓ Cobros CoDi | ✓ Todo el plan básico |
| ✓ Historial básico | ✓ Control de inventario |
| ✓ Registro de efectivo | ✓ Reportes avanzados |
| ✓ Modo accesible | ✓ Múltiples vendedores |
| ✓ Confirmación por voz | ✓ Exportación a Excel |

Los precios son hipotéticos y dependen de validarlos comercialmente y de los costos de operación. La idea es **no cobrar por usar CoDi**, sino ganar dinero con herramientas extra para administrar el negocio, respetando los términos del proveedor (las reglas también prohíben revender el acceso a la API).

### A.11 Cómo destacar frente a los demás participantes (PDF §11)
Los criterios oficiales son Integración de CoDi y Pey 30 %, Impacto y relevancia 25 %, Ejecución técnica 15 %, Experiencia y diseño 15 % y Originalidad 15%. Ya se confirmaron con las reglas (ver §8).

La propuesta sugiere hacer una prueba con **cinco pequeños comerciantes y cinco adultos mayores**, siempre que tengan tiempo y den su consentimiento. Mediría cuatro cosas:
- el tiempo que toma hacer un cobro;
- cuántas personas logran hacerlo sin ayuda;
- cuántos errores cometen;
- cuánta confianza les da la confirmación auditiva.

Presentar resultados reales, aunque salgan de una muestra pequeña, demuestra que el equipo no solo hizo software: diseñó una solución pensando en sus usuarios.

### A.12 Propuesta para compartir con los compañeros (PDF §12)

<details>
<summary>Texto completo para compartir</summary>

**Paga MX — Digitalización de pagos e inclusión financiera en México**
*Propuesta de proyecto para hackatón*

**Planteamiento del problema.** Actualmente, países como China han logrado incorporar los pagos mediante códigos QR a la vida cotidiana de su población, permitiendo realizar compras desde grandes establecimientos hasta pequeños comercios utilizando dispositivos móviles. En México contamos con tecnologías como CoDi que permiten realizar operaciones similares. Sin embargo, existen barreras económicas, sociales y tecnológicas que dificultan su adopción, entre ellas la dependencia del efectivo, la informalidad comercial, la desconfianza en los pagos electrónicos y la brecha tecnológica entre generaciones.

**Propuesta de solución.** Desarrollar una plataforma de cobros digitales mediante códigos QR que facilite el uso de CoDi entre pequeños comerciantes, trabajadores independientes, adultos mayores y personas con poca experiencia tecnológica. La plataforma estaría diseñada específicamente para las necesidades del mercado mexicano, ofreciendo una interfaz sencilla, accesible e intuitiva, sin requerir terminales bancarias adicionales.

**Funcionalidades principales.**
- Generación de códigos QR para realizar cobros.
- Confirmación automática de pagos.
- Notificaciones auditivas y visuales.
- Modo accesible para personas con poca experiencia tecnológica.
- Registro de ventas en efectivo y digitales.
- Historial y reportes de ventas.
- Capacitación interactiva sobre el uso de CoDi.
- Prevención de fraudes mediante la validación de operaciones.

**Diferenciador.** A diferencia de otras plataformas de pago, Paga MX no busca sustituir inmediatamente el efectivo, sino facilitar una transición gradual hacia los pagos digitales. El proyecto busca utilizar la tecnología como una herramienta de inclusión, permitiendo que personas de diferentes generaciones puedan participar en la economía digital.

**Integración tecnológica.** Se utilizará la infraestructura de CoDi mediante la API requerida por el hackatón, complementada con una aplicación web, servicios backend y una base de datos para administrar las operaciones.

**Impacto esperado.**
- Impulsar la inclusión financiera.
- Reducir la brecha tecnológica.
- Facilitar la digitalización de pequeños comercios.
- Incrementar la confianza en los pagos electrónicos.
- Promover la adopción de CoDi.
- Mejorar la administración de pequeños negocios.

**Visión del proyecto:** lograr que pagar digitalmente en un mercado, tianguis o pequeño comercio mexicano sea tan sencillo y cotidiano como pagar en efectivo.

</details>

### A.13 Identidad y cierre (PDF §13)
- Los nombres y eslóganes posibles, y los tres pilares (Inclusión, Confianza, Digitalización), están en §0.
- La propuesta pedía confirmar antes de empezar a qué hackatón se inscriben, qué API piden y cuánto tiempo hay. Ya está resuelto: es el Hackatón México 2026, la API es la de Pey y el cierre es el 15 dic 2026 a las 23:59 (hora de CDMX). La adaptación para Openpay ya no hace falta [Decided].
- Frase para cerrar ante el jurado: **«No buscamos que México deje de utilizar efectivo de un día para otro. Buscamos que ningún mexicano se quede fuera de la economía digital por no saber utilizar la tecnología».**
- Ahí está el verdadero valor de la idea, y es lo que separa a PagaMX de un proyecto que solo genera códigos QR.

### A.14 Nota de edición del PDF y estado de verificación
El PDF dice: «se reproduce el contenido de la propuesta anterior; los elementos interactivos y las imágenes de referencia se adaptaron a un formato estático de Word. Las cifras, reglas y fechas se conservan tal como se presentaron y no se han vuelto a verificar en esta edición».

Las cifras, las reglas, las fechas y la API **se verificaron el 2026-12-14** (§10 y Anexo B). Lo único que sigue con fuente secundaria es el 38 % de quienes conocen CoDi.

## Anexo B — Hackatón México 2026: datos clave (página del evento + reglas, consultadas el 2026-12-14)

- **Organizan:** SpaceXAI, Pey y AI Builders México, con el acompañamiento de SEDECO y Utopía.
- **Mentores:** Scale AI, ADTD, OpenBank y Primero AI.
- **Jurado:** Pey, AI Builders México y Mau Barón.
- **Formato:** en línea, desde cualquier parte de México; individual o en equipo (de 1 a 10 personas, con un Representante); 4 semanas para construir.
- **Fechas:**
  - 14 nov: arranque nacional, con activaciones en CDMX, Monterrey, Guadalajara, Puebla, Villahermosa, León y Culiacán.
  - 15 dic: cierre de entregas, a las 23:59 hora de CDMX.
  - 19 dic: resultados.
- **Por qué ahora, según los organizadores:** CoDi permite cobrar y pagar al instante entre cuentas, sin comisión por transacción, y las nuevas reglas nacionales empezaron a aplicar el 14 de diciembre.
- **Antecedentes:**
  - 8 hackatones presenciales en 7 ciudades.
  - Unos 1,000 asistentes en 7 ciudades, de los que 400 fueron en CDMX.
  - 200 proyectos y 63,000 USD en créditos.
  - Los encuentros fueron el OpenAI DevDay Exchange (7 nov, CDMX) y el Cursor Hackatón México (14 nov, 7 ciudades).
- **Hoja de ideas:** son 20 ideas en 4 caminos.
  - Los caminos son: negocios que cobran y entregan; servicios que se activan solos; experiencias para una demo en vivo; y coordinación y control para negocios. Este último incluye la idea 19, «Facturas que se concilian solas».
  - La guía es empezar con una pantalla, un cobro y una acción que se pueda comprobar.
  - También pide confirmar el pago en el servidor, no cobrar dos veces el mismo pago y probar las notificaciones bancarias antes del demo.
- **Ganadores previos:**

| Proyecto | Encuentro / lugar | Qué hace | Link |
|---|---|---|---|
| Varísimo | OpenAI DevDay Exchange · 1.º | Asistente de cobros CoDi por WhatsApp; el bot avisa cuando llega el pago | https://varisimo.vercel.app/ |
| Barrio | OpenAI DevDay Exchange · 2.º | Pedir por voz o texto en los negocios de la colonia y pagar con CoDi | https://jade-paprenjak-a98b06.netlify.app/ |
| Transfiereme | OpenAI DevDay Exchange · 3.º | Plataforma de cobros CoDi para vendedores | https://github.com/rarmentas/dev-dey-transfiereme |
| Abarpay | Cursor Hackatón México · 1.º | Punto de venta con CoDi para tienditas y abarrotes | https://github.com/carlosgdelvalle/tienditapp |
| Nonco | Cursor Hackatón México · 2.º | CLI, x402, cobranza y control de acceso sobre pey | https://pey-hackathon.exe.xyz/ |
| Coperacha | Cursor Hackatón México · 3.º | Colectas para regalos; si se llega a la meta, cada quien paga con CoDi | https://coperacha.app/ |

- **Premios:** más de 1 millón de pesos en valor.
  - 1.º lugar: $60,000 MXN; 2.º: $30,000; 3.º: $15,000. Los tres primeros reciben además 12 meses del plan MAX, una visita a Google CDMX y difusión del proyecto.
  - Del 4.º al 100.º hay meses gratis de los planes MAX o PRO.
  - Los bounties de Shopify y WordPress (de $60,000 cada uno) van aparte y están fuera de alcance (§9).
- **Reglas clave:**
  - Pueden participar mayores de 18 años. De 15 a 17 se puede con permiso del padre, madre o tutor, pero un menor no puede tener credenciales de la API. Cada persona tiene una sola cuenta, con su nombre real.
  - Solo se evalúa lo construido entre el 14 nov y el cierre. Se puede usar código previo si se declara, pero la integración con pey tiene que ser nueva.
  - La IA está permitida sin restricciones, y el equipo responde por lo que produce.
  - La propiedad intelectual es del equipo. Los organizadores reciben una licencia para difundir el nombre, la descripción, el logo, las capturas, el video, la Demo y los nombres del equipo, pero no el código.
  - Integración real: se pide generar al menos un cobro CoDi por la API (QR, push o link) y reaccionar a su resultado. Textualmente: «Una integración decorativa, simulada o solo prometida no cumple este requisito.»
  - Causas de descalificación:
    - entrega incompleta, o Demo o video que no funcionan al cierre;
    - información falsa en el registro, la entrega o las métricas;
    - actividades prohibidas: engañar al pagador, phishing, cobros masivos no solicitados, mandar los pagos a cuentas concentradoras, ingeniería inversa, comparativas contra competidores, montar infraestructura de cobro que compita y revender acceso a la API;
    - sectores prohibidos sin autorización;
    - nombres que den a entender un aval oficial;
    - componentes previos sin declarar o plagio;
    - entregas duplicadas;
    - no responder una verificación en 48 h;
    - violar el código de conducta o sabotear.
  - Cómo se juzga:
    1. Primero se revisa que la entrega esté completa y cumpla las reglas.
    2. Luego al menos 2 jurados revisan cada proyecto.
    3. Entre el cierre y los resultados, el jurado puede pedir una demo en vivo de hasta 20 min.
    4. Si hay empate, gana el mayor puntaje en CoDi y API, luego el de impacto, y al final decide la presidencia del jurado.
- **Links:**
  - Reglas: https://hackatonmexico.com/reglas
  - Ideas: https://hackatonmexico.com/ideas
  - Registro y Portal: https://pey.build/signup
  - Premios: https://pey.build/prizes
  - Términos: https://hackatonmexico.com/terminos
  - Privacidad: https://hackatonmexico.com/privacidad
  - Contacto: hola@aibuilders.lat

