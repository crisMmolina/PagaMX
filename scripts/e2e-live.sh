#!/usr/bin/env bash
# Verificación E2E de PagaMX (PMX-009).
# - Con LIVE_URL (o Live-URL: en .uak/PROJECT.md): valida salud, SPA, 404, auth demo, ventas, validación de cobros y rechazo de firma webhook.
# - Sin LIVE_URL (y sin E2E_REQUIRE_LIVE=1): levanta el build de producción local y valida salud, SPA, 404, 401 y rechazo webhook sin DB.
set -euo pipefail

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
cd "$ROOT"

TARGET_URL="${LIVE_URL:-}"
if [ -z "$TARGET_URL" ] && [ -f .uak/PROJECT.md ]; then
  proj_url=$(sed -n 's/^Live-URL:[[:space:]]*//p' .uak/PROJECT.md | tr -d '\r' | head -n 1 || true)
  case "$proj_url" in
    https://*|http://*) TARGET_URL="$proj_url" ;;
  esac
fi
TARGET_URL="${TARGET_URL%/}"

TMP_DIR=$(mktemp -d "${TMPDIR:-/tmp}/pagamx-e2e.XXXXXX")
SERVER_PID=""
cleanup() {
  if [ -n "$SERVER_PID" ]; then
    kill "$SERVER_PID" >/dev/null 2>&1 || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

expect_status() {
  local method="$1" url="$2" expected="$3" body="${4:-}" cookie_flag="${5:-}"
  local out="$TMP_DIR/resp.out"
  local code
  if [ -n "$body" ]; then
    code=$(curl -sS -o "$out" -w '%{http_code}' -X "$method" -H 'Content-Type: application/json' ${cookie_flag:+$cookie_flag} -d "$body" "$url")
  else
    code=$(curl -sS -o "$out" -w '%{http_code}' -X "$method" ${cookie_flag:+$cookie_flag} "$url")
  fi
  if [ "$code" != "$expected" ]; then
    echo "E2E_FAIL $method $url: expected HTTP $expected, got $code" >&2
    head -c 300 "$out" >&2 || true
    echo "" >&2
    exit 1
  fi
}

run_core_checks() {
  local base="$1"

  # 1. Salud del servidor
  expect_status GET "$base/api/health" 200
  grep -q '"ok":true' "$TMP_DIR/resp.out" || { echo "E2E_FAIL /api/health body missing ok:true" >&2; exit 1; }

  # 2. Landing y fallback SPA servidos desde web/dist
  expect_status GET "$base/" 200
  grep -q 'PagaMX' "$TMP_DIR/resp.out" || { echo "E2E_FAIL / missing PagaMX" >&2; exit 1; }
  expect_status GET "$base/app/login" 200

  # 3. Ruta API inexistente devuelve 404 JSON
  expect_status GET "$base/api/does-not-exist" 404
  grep -q 'not_found' "$TMP_DIR/resp.out" || { echo "E2E_FAIL /api/does-not-exist body missing not_found" >&2; exit 1; }

  # 4. Endpoints protegidos y webhook sin firma rechazan con 401
  expect_status GET "$base/api/me" 401
  expect_status POST "$base/api/webhooks/pey" 401 '{"type":"codi.qr.payment_received"}'
}

if [ -n "$TARGET_URL" ]; then
  run_core_checks "$TARGET_URL"

  COOKIE_JAR="$TMP_DIR/cookies.txt"
  # 5. Flujo autenticado con Postgres real (cuenta demo, resumen de ventas y validación de cobro)
  local_code=$(curl -sS -o "$TMP_DIR/resp.out" -w '%{http_code}' -c "$COOKIE_JAR" -X POST -H 'Content-Type: application/json' -d '{}' "$TARGET_URL/api/auth/demo")
  [ "$local_code" = "200" ] || { echo "E2E_FAIL POST /api/auth/demo expected 200, got $local_code" >&2; exit 1; }

  local_code=$(curl -sS -o "$TMP_DIR/resp.out" -w '%{http_code}' -b "$COOKIE_JAR" "$TARGET_URL/api/me")
  [ "$local_code" = "200" ] || { echo "E2E_FAIL GET /api/me expected 200, got $local_code" >&2; exit 1; }
  grep -q 'Don Jos' "$TMP_DIR/resp.out" || { echo "E2E_FAIL /api/me missing demo contact" >&2; exit 1; }

  local_code=$(curl -sS -o "$TMP_DIR/resp.out" -w '%{http_code}' -b "$COOKIE_JAR" "$TARGET_URL/api/ventas?dia=hoy")
  [ "$local_code" = "200" ] || { echo "E2E_FAIL GET /api/ventas?dia=hoy expected 200, got $local_code" >&2; exit 1; }
  grep -q '"resumen"' "$TMP_DIR/resp.out" && grep -q '"historial"' "$TMP_DIR/resp.out" || { echo "E2E_FAIL /api/ventas missing resumen/historial" >&2; exit 1; }

  local_code=$(curl -sS -o "$TMP_DIR/resp.out" -w '%{http_code}' -b "$COOKIE_JAR" -X POST -H 'Content-Type: application/json' -d '{"monto_centavos":0}' "$TARGET_URL/api/cobros")
  [ "$local_code" = "400" ] || { echo "E2E_FAIL POST /api/cobros invalid monto expected 400, got $local_code" >&2; exit 1; }

  echo "E2E_LIVE_PASS $TARGET_URL"
  exit 0
fi

if [ "${E2E_REQUIRE_LIVE:-0}" = "1" ]; then
  echo "E2E_FAIL: LIVE_URL no está definida y Live-URL en .uak/PROJECT.md es '-'. Ejecuta: LIVE_URL=https://<tu-dominio> bash scripts/e2e-live.sh" >&2
  exit 1
fi

if [ ! -f server/dist/index.js ] || [ ! -f web/dist/index.html ]; then
  npm run build >/dev/null
fi

PORT_LOCAL="${UAK_PORT:-3998}"
PORT="$PORT_LOCAL" node server/dist/index.js >"$TMP_DIR/server.log" 2>&1 &
SERVER_PID=$!

BASE_LOCAL="http://127.0.0.1:$PORT_LOCAL"
ready=0
for _ in $(seq 1 40); do
  if curl -fsS "$BASE_LOCAL/api/health" >/dev/null 2>&1; then
    ready=1
    break
  fi
  sleep 0.5
done
[ "$ready" = "1" ] || { cat "$TMP_DIR/server.log" >&2 || true; echo "E2E_FAIL: el servidor local no respondió en $BASE_LOCAL" >&2; exit 1; }

run_core_checks "$BASE_LOCAL"
echo "E2E_LOCAL_PASS $BASE_LOCAL (pendiente LIVE_URL en Render para flujo completo con Postgres y cobro real)"
