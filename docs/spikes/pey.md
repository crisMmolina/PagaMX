# Spike PMX-003 · Pey: cobro CoDi real y firma del webhook

Estado: **QR real creado en producción (`HTTP 201`, `id=355128e846`, $0.01, `expiration` 600). Pendiente: pagar el QR, copiar el webhook real y `PEY_WEBHOOK_SECRET`.** Nada se simuló.

## Resultado 2026-12-16 (crear-qr en producción)

- Respuesta `201` guardada sin secretos en `spikes/pey/fixtures/crear-qr-201.json`. Trae `id` (IDC `355128e846`), `qrString` y `amount` 0.01. La prueba se hace con $0.01, por decisión del equipo; el QR de $1.00 anterior ya no está en el fixture.
- Intentos previos: `400 INVALID_STATE` («API key does not have CoDi enabled») y después `403 Forbidden` con la key nueva, antes de copiar el `.env` al worktree. Los fixtures están en `spikes/pey/fixtures/crear-qr-400.json` y `crear-qr-403.json`.
- Falta por verificar: el pago real del QR, el payload de «Webhook Logs», `PEY_WEBHOOK_SECRET` y la cuenta que recibe el dinero.

## Prueba real ejecutada en producción (2026-12-15T19:39:53Z)

- **Endpoint probado:** `POST https://api.pey.mx/codi/qr` con `Authorization: Bearer <PEY_API_KEY>` desde `spikes/pey/crear-qr.ts` (`amount: 1`, `concept: "Spike PMX-003 prueba"`, `expiration: 600`, `numRef: "1"`, `generateImage: false`).
- **Respuesta real capturada:** `HTTP 400` (`content-type: application/json`), guardada sin secretos en `spikes/pey/fixtures/crear-qr-400.json`:
  ```json
  {
    "error": {
      "message": "API key does not have CoDi enabled",
      "type": "INVALID_STATE",
      "requestId": "IcSdfhQNIAMESRw="
    }
  }
  ```
- **Diagnóstico:** la llave `PEY_API_KEY` en `.env` autenticó en el API de producción de Pey, pero esa API key / cuenta aún no tiene habilitado CoDi en el portal de Pey (`INVALID_STATE`).
- **Compatibilidad con `server/src/pey/pey-http-client.ts`:**
  - La URL (`https://api.pey.mx/codi/qr`), cabeceras (`Authorization: Bearer …`, `Content-Type: application/json`) y payload coinciden con producción.
  - **Hallazgo real:** las respuestas de error de Pey traen `{ "error": { "message", "type", "requestId" } }`. Actualmente `createPeyHttpClient` (`server/src/pey/pey-http-client.ts:35`) lanza `PeyError(res.status, "Pey respondió 400")` sin leer `error.message`/`error.type`; conviene conservar `error.type` / `error.message` en un ajuste posterior para diagnosticar fallos como `INVALID_STATE` o `CALL_LIMIT_REACHED`.
  - La forma exitosa `201` (`id`, `qrString`, `qrImage`) y `GET /transaction/{id}` quedan pendientes de confirmar en cuanto se habilite CoDi en la llave.

## Bloqueos actuales

- **CoDi no habilitado en `PEY_API_KEY`:** falta activar CoDi en la cuenta/llave desde el portal de Pey (https://pey.build) o generar una nueva `PEY_API_KEY` con permisos CoDi activos.
- **`PEY_WEBHOOK_SECRET` pendiente:** todavía no está definido en `.env`, por lo que no se puede ejecutar `spikes/pey/verificar-webhook.ts` contra un payload real de «Webhook Logs».
- Para desbloquear:
  1. Habilitar CoDi en la `PEY_API_KEY` (y vincular cuenta CoDi o cuenta de prueba en Pey) + agregar `PEY_WEBHOOK_SECRET` (`whsec_…`) en `.env`.
  2. Correr `npm --prefix spikes/pey run crear-qr` para obtener el QR real (`HTTP 201`) en `spikes/pey/fixtures/`.
  3. Pagar el QR de $0.01, guardar el webhook real en `spikes/pey/fixtures/webhook-real.json` y correr `npm --prefix spikes/pey run verificar-webhook -- fixtures/webhook-real.json`.

## Lo que ya se sabe de la documentación pública (no verificado en producción)

Fuentes: https://docs.pey.mx/openapi.json y https://docs.pey.mx/docs/webhooks/ (la página de `codi.qr.payment_received` muestra el mismo ejemplo).

- **Crear QR:** `POST https://api.pey.mx/codi/qr`, `Authorization: Bearer <api-key>`. Body: `amount` (MXN, número; `$1.00` = `1`), `concept` (≤ 40 car.), `expiration` (segundos, mínimo 360; el spike usa 600), `numRef` (string, 1–7 dígitos), `generateImage` (bool), `bankAccountId` (opcional), `metadata` (opcional). Respuesta 201: `id` (IDC de Banxico), `qrString`, `qrImage` (solo con `generateImage: true`).
- **Webhook `codi.qr.payment_received` (ejemplo de la doc):** campos `amount`, `apiKeyId`, `codiQrId`, `concept`, `datePaid` (epoch en segundos), `numRef`, `transactionId`, `type`. Llega como `POST` al endpoint configurado.
- **Firma:** la doc indica cabecera `webhook-signature: v1,…` y verificación con Standard Webhooks. Standard Webhooks define además `webhook-id` y `webhook-timestamp`. Los nombres exactos de la entrega real se confirman con el primer payload copiado de «Webhook Logs».
- **Tolerancia de tiempo:** la librería `standardwebhooks` usa 300 s por defecto. Pendiente confirmar que Pey usa ese valor.
- **Cuenta que recibe el dinero:** sin `bankAccountId`, el pago va a la cuenta de pago vinculada a la API key. La doc menciona una cuenta de pruebas de Pey mientras se activa la propia. Pendiente confirmar con un pago real de $0.01 a cuál cae.
- **Tiempo de llegada del webhook:** pendiente de medir con el pago real.

## Pendiente de la prueba real

1. `crear-qr.ts` → `fixtures/crear-qr-200.json` (sin llave ni cabeceras de autenticación).
2. Pagar el QR de $0.01 con una cuenta real; copiar el payload y las cabeceras desde «Webhook Logs» a `spikes/pey/fixtures/webhook-real.json` (`{ headers, rawBody }`, cuerpo exacto).
3. `verificar-webhook.ts` debe dar OK al payload real y rechazar el payload alterado.
4. Anotar: nombres exactos de cabeceras, tolerancia, tiempo de llegada, cuenta destino.

## Archivos

- `spikes/pey/crear-qr.ts`: crea el QR de $0.01 y guarda la respuesta sin secretos (redacta cualquier campo con `key|secret|token|authorization`).
- `spikes/pey/verificar-webhook.ts`: verifica un payload real con `standardwebhooks` y prueba que uno alterado falla.
- `spikes/pey/package.json`: dependencia `standardwebhooks` y scripts `crear-qr` / `verificar-webhook`.

## Resultado de la prueba real (15 dic 2026)

- **Pago:** QR CoDi de $0.01 (`codiQrId` 35af397c69), pagado desde BBVA (Pago QR CoDi, $1.00 en la prueba previa; clave de rastreo registrada en el comprobante).
- **Webhook recibido:** Pey lo entregó a `https://pagamx.onrender.com/api/webhooks/pey` y la respuesta fue **200**. Payload con los campos de la documentación más `bankAccountId: null` y `metadata` (`clabe`, `bankCode`, `trackingKey`, `externalMetadata.cobroId`).
- **Hallazgo:** `bankAccountId: null` no pasaba la validación (`z.string().optional()`). El handler descartaba el evento y respondía 200, así que el cobro quedó `PENDIENTE`. Corregido en PR #12 (`fix/webhook-null-fields`): el esquema acepta `null` en los campos opcionales, con prueba de regresión.
- **Después del fix:** dos ventas CoDi registradas en PagaMX el mismo día (monto $0.01 y $0.10), con el total del día correcto.
- **Pendiente:** guardar el payload con sus cabeceras reales en `fixtures/webhook-real.json` y correr `verificar-webhook` contra él. Los cuerpos de Webhook Logs que tenemos están re-serializados, así que no son los bytes exactos que firma Pey.
