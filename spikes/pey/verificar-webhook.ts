// Spike PMX-003: verifica un payload REAL de codi.qr.payment_received copiado de
// «Webhook Logs» de Pey con la librería oficial Standard Webhooks.
//
// Uso (desde spikes/pey):
//   PEY_WEBHOOK_SECRET=whsec_... npm run verificar-webhook -- fixtures/webhook-real.json
//
// El archivo JSON debe tener { "headers": { "webhook-id", "webhook-timestamp", "webhook-signature" },
// "rawBody": "<cuerpo exacto tal como llegó>" }. El secreto nunca se imprime.

import { readFileSync } from "node:fs";
import { Webhook } from "standardwebhooks";

type Entrega = { headers: Record<string, string>; rawBody: string };

function main(): void {
  const secret = process.env.PEY_WEBHOOK_SECRET;
  if (!secret) {
    console.error("PEY_WEBHOOK_SECRET no está definida. No se verificó nada.");
    process.exit(2);
  }
  const ruta = process.argv[2];
  if (!ruta) {
    console.error("Uso: verificar-webhook.ts <entrega.json>");
    process.exit(2);
  }

  const entrega = JSON.parse(readFileSync(ruta, "utf8")) as Entrega;
  const wh = new Webhook(secret);

  // 1) El payload real debe verificar.
  try {
    const payload = wh.verify(entrega.rawBody, entrega.headers) as { type?: string };
    console.log(`OK payload real verificado · type=${payload.type ?? "?"}`);
  } catch (err) {
    console.error("FALLA: el payload real no verificó:", err instanceof Error ? err.message : err);
    process.exit(1);
  }

  // 2) Un payload alterado (cambio de monto) debe fallar.
  const alterado = entrega.rawBody.replace(/"amount":\s*([0-9.]+)/, '"amount":999999');
  if (alterado === entrega.rawBody) {
    console.error("No se encontró \"amount\" para alterar; prueba negativa no ejecutada.");
    process.exit(1);
  }
  try {
    wh.verify(alterado, entrega.headers);
    console.error("FALLA: el payload alterado PASÓ la verificación.");
    process.exit(1);
  } catch {
    console.log("OK payload alterado rechazado");
  }
}

main();
