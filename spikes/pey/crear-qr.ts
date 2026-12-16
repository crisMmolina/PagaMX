// Spike PMX-003: crea un QR CoDi real de $1.00 MXN en producción de Pey y guarda
// la respuesta SIN secretos en fixtures/. Nada se simula: si no hay llave, sale con error.
//
// Uso (desde spikes/pey): npm run crear-qr
// La llave se lee de PEY_API_KEY (del entorno o de ../../.env vía --env-file-if-exists).
// Nunca se imprime ni se guarda el valor de la llave.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const FIXTURES = join(here, "fixtures");
const BASE_URL = "https://api.pey.mx";

const SENSIBLE = /key|secret|token|authorization|cookie|password/i;

function sinSecretos(valor: unknown): unknown {
  if (Array.isArray(valor)) return valor.map(sinSecretos);
  if (valor && typeof valor === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(valor)) {
      out[k] = SENSIBLE.test(k) ? "[REDACTED]" : sinSecretos(v);
    }
    return out;
  }
  return valor;
}

async function main(): Promise<void> {
  const apiKey = process.env.PEY_API_KEY;
  if (!apiKey) {
    console.error("PEY_API_KEY no está definida. No se llamó a Pey. Ver docs/spikes/pey.md.");
    process.exit(2);
  }

  // Pey espera montos en MXN (no centavos). $1.00 = 1.
  const body = {
    amount: 0.01,
    concept: "Spike PMX-003 prueba",
    expiration: 600,
    numRef: "1",
    generateImage: false,
  };

  const capturedAt = new Date().toISOString();
  const res = await fetch(`${BASE_URL}/codi/qr`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const text = await res.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = text;
  }

  // Solo se guardan cabeceras de respuesta de una lista blanca; ninguna de la petición.
  const allow = ["content-type", "date", "x-request-id", "x-amzn-requestid", "server"];
  const headers: Record<string, string> = {};
  for (const name of allow) {
    const v = res.headers.get(name);
    if (v) headers[name] = v;
  }

  const fixture = {
    capturedAt,
    note: "Respuesta real de POST /codi/qr en producción (api.pey.mx). Sin credenciales.",
    request: { method: "POST", url: `${BASE_URL}/codi/qr`, body },
    response: { status: res.status, headers, body: sinSecretos(parsed) },
  };

  mkdirSync(FIXTURES, { recursive: true });
  const archivo = join(FIXTURES, `crear-qr-${res.status}.json`);
  writeFileSync(archivo, JSON.stringify(fixture, null, 2) + "\n");

  console.log(`HTTP ${res.status} · guardado en ${archivo}`);
  if (!res.ok) process.exit(1);
  const id = (parsed as { id?: string })?.id;
  console.log(`QR creado: id=${id ?? "(sin id)"}`);
}

main().catch((err) => {
  console.error("Error llamando a Pey:", err instanceof Error ? err.message : err);
  process.exit(1);
});
