# Fixtures Pey (derivados de la documentación, NO respuestas reales)

- `codi-qr-create.response.json`: forma de la respuesta 201 de `POST /codi/qr`, tomada del ejemplo de
  https://docs.pey.mx/openapi.json (`/codi/qr`).
- `codi-qr-payment-received.webhook.json`: payload de `codi.qr.payment_received`, tomado del ejemplo de
  https://docs.pey.mx/en/docs/webhooks/codi/qr/

Son de documentación pública. Se reemplazan por payloads reales de la cuenta de PMX-003 (Webhook Logs del portal)
cuando lleguen. No contienen secretos: el `whsec_` y la API key nunca van aquí.
