# Spike PMX-003 · Pey: cobro CoDi real y firma del webhook

Estado: **BLOCKED — sin acceso a producción en esta sesión.** No se llamó a Pey, no hay fixtures reales y nada se simuló.

## Bloqueo

- `PEY_API_KEY` no está definida en el entorno ni en `.env` de la raíz de este worktree (`spikes/pey/` la lee con `--env-file-if-exists=../../.env`). `.env` está en `.gitignore` y no se copia a los worktrees.
- `PEY_WEBHOOK_SECRET` tampoco está disponible (misma causa).
- Resultado de `npm run crear-qr` en `spikes/pey/`: `PEY_API_KEY no está definida. No se llamó a Pey.` (exit 2).
- Para desbloquear: poner `.env` con `PEY_API_KEY` y `PEY_WEBHOOK_SECRET` (`whsec_…`) en la raíz del worktree, o pasar la ruta del `.env` real al ejecutar. Luego `npm run crear-qr` y `npm run verificar-webhook -- fixtures/webhook-real.json`.

## Lo que ya se sabe de la documentación pública (no verificado en producción)

Fuentes: https://docs.pey.mx/openapi.json y https://docs.pey.mx/docs/webhooks/ (la página de `codi.qr.payment_received` muestra el mismo ejemplo).

- **Crear QR:** `POST https://api.pey.mx/codi/qr`, `Authorization: Bearer <api-key>`. Body: `amount` (MXN, número; `$1.00` = `1`), `concept` (≤ 40 car.), `expiration` (segundos, mínimo 360; el spike usa 600), `numRef` (string, 1–7 dígitos), `generateImage` (bool), `bankAccountId` (opcional), `metadata` (opcional). Respuesta 201: `id` (IDC de Banxico), `qrString`, `qrImage` (solo con `generateImage: true`).
- **Webhook `codi.qr.payment_received` (ejemplo de la doc):** campos `amount`, `apiKeyId`, `codiQrId`, `concept`, `datePaid` (epoch en segundos), `numRef`, `transactionId`, `type`. Llega como `POST` al endpoint configurado.
- **Firma:** la doc indica cabecera `webhook-signature: v1,…` y verificación con Standard Webhooks. Standard Webhooks define además `webhook-id` y `webhook-timestamp`. Los nombres exactos de la entrega real se confirman con el primer payload copiado de «Webhook Logs».
- **Tolerancia de tiempo:** la librería `standardwebhooks` usa 300 s por defecto. Pendiente confirmar que Pey usa ese valor.
- **Cuenta que recibe el dinero:** sin `bankAccountId`, el pago va a la cuenta de pago vinculada a la API key. La doc menciona una cuenta de pruebas de Pey mientras se activa la propia. Pendiente confirmar con un pago real de $1.00 a cuál cae.
- **Tiempo de llegada del webhook:** pendiente de medir con el pago real.

## Pendiente de la prueba real

1. `crear-qr.ts` → `fixtures/crear-qr-200.json` (sin llave ni cabeceras de autenticación).
2. Pagar el QR de $1.00 con una cuenta real; copiar el payload y las cabeceras desde «Webhook Logs» a `spikes/pey/fixtures/webhook-real.json` (`{ headers, rawBody }`, cuerpo exacto).
3. `verificar-webhook.ts` debe dar OK al payload real y rechazar el payload alterado.
4. Anotar: nombres exactos de cabeceras, tolerancia, tiempo de llegada, cuenta destino.

## Archivos

- `spikes/pey/crear-qr.ts`: crea el QR de $1.00 y guarda la respuesta sin secretos (redacta cualquier campo con `key|secret|token|authorization`).
- `spikes/pey/verificar-webhook.ts`: verifica un payload real con `standardwebhooks` y prueba que uno alterado falla.
- `spikes/pey/package.json`: dependencia `standardwebhooks` y scripts `crear-qr` / `verificar-webhook`.
