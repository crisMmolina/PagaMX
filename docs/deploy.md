# Deploy en producción · PagaMX (`PMX-009`)

Estado: **Listo para desplegar por el humano** (pendiente crear Postgres/Render, registrar webhook en Pey y correr el cobro real de `$0.01`).

## Checklist

- [x] `Dockerfile` + `render.yaml` listos en la raíz del repo (`GET /api/health` + `web/dist` + API Express).
- [x] `scripts/e2e-live.sh` verificado contra el build de producción local (`E2E_LOCAL_PASS`).
- [ ] **Paso 1:** Base de datos PostgreSQL creada + migración `001_init.sql` + seed demo ejecutados.
- [ ] **Paso 2:** Servicio desplegado en Render con URL HTTPS pública (`https://<tu-servicio>.onrender.com`).
- [ ] **Paso 3:** Webhook `https://<tu-servicio>.onrender.com/api/webhooks/pey` registrado en Pey y `PEY_WEBHOOK_SECRET` guardado en Render.
- [ ] **Paso 4:** `LIVE_URL=https://<tu-servicio>.onrender.com bash scripts/e2e-live.sh` en verde (`E2E_LIVE_PASS`).
- [ ] **Paso 5:** Cobro real de `$0.01` MXN completado con voz (`transactionId` anotado abajo) y `Live-URL:` actualizado en `.uak/PROJECT.md`.

---

## Paso 1 — PostgreSQL (Supabase o Render Postgres)

1. Crea una base de datos PostgreSQL y copia la cadena de conexión `DATABASE_URL` (con `?sslmode=require` si el proveedor lo exige).
2. Aplica la migración inicial ([server/src/db/migrations/001_init.sql](../server/src/db/migrations/001_init.sql)):
   ```bash
   psql "$DATABASE_URL" -f server/src/db/migrations/001_init.sql
   ```
   *(Si usas Supabase sin `psql`, pega el contenido de `server/src/db/migrations/001_init.sql` en el SQL Editor y ejecútalo.)*
3. Siembra la cuenta demo (**Frutas y verduras Don José**, teléfono `5500000000`, PIN por defecto `1234`, y las 32 ventas `demo_data` del día en `America/Mexico_City`):
   ```bash
   npm run build -w server
   DATABASE_URL="$DATABASE_URL" node --input-type=module -e "
     import { Pool } from 'pg';
     import { PgRepo } from './server/dist/db/pg-repo.js';
     import { seedDemo } from './server/dist/db/seed-demo.js';
     import { diaMexico } from './server/dist/contract/money.js';
     import { hashPin } from './server/dist/features/auth/pin.js';
     const pool = new Pool({ connectionString: process.env.DATABASE_URL });
     const pinHash = await hashPin(process.env.DEMO_PIN ?? '1234');
     const res = await seedDemo(new PgRepo(pool), { fecha: diaMexico(new Date()), pinHash });
     console.log(res);
     await pool.end();
   "
   ```

---

## Paso 2 — Desplegar en Render (`render.yaml` + `Dockerfile`)

1. En [Render](https://dashboard.render.com/) → **New +** → **Blueprint** (o **Web Service** con Docker), conecta el repositorio `crisMmolina/PagaMX` en la rama `main`.
2. Render detectará `render.yaml` (`runtime: docker`, `dockerfilePath: ./Dockerfile`, `healthCheckPath: /api/health`).
3. Configura las variables de entorno en Render (el secreto del webhook se agrega en el Paso 3):
   - `DATABASE_URL`: la URL de tu PostgreSQL del Paso 1.
   - `PEY_API_KEY`: tu API key de producción de Pey **con CoDi habilitado**.
   - `SESSION_SECRET`: genera una cadena segura con `openssl rand -hex 32`.
   - `PEY_WEBHOOK_SECRET`: déjala temporalmente vacía hasta completar el Paso 3.
4. Espera a que termine el build y verifica que responda salud:
   ```bash
   curl -fsS https://<tu-servicio>.onrender.com/api/health
   ```

---

## Paso 3 — Registrar el webhook en el portal de Pey

1. Entra al portal de Pey (`https://pey.build`) en la sección de webhooks de tu API key de producción.
2. Registra el endpoint público:
   - **URL:** `https://<tu-servicio>.onrender.com/api/webhooks/pey`
   - **Evento:** `codi.qr.payment_received`
3. Copia el secreto **`whsec_...`** que Pey muestra una sola vez.
4. Agrégalo en Render como `PEY_WEBHOOK_SECRET` (y en tu `.env` local si vas a correr el spike `PMX-003`) y guarda para reiniciar el servicio.

---

## Paso 4 — Verificación automatizada en vivo

Ejecuta la verificación completa contra la URL pública:

```bash
LIVE_URL=https://<tu-servicio>.onrender.com E2E_REQUIRE_LIVE=1 bash scripts/e2e-live.sh
```

Debe imprimir `E2E_LIVE_PASS https://<tu-servicio>.onrender.com` y salir con código `0`.

---

## Paso 5 — Cobro real de `$0.01` MXN y actualización final

1. Abre `https://<tu-servicio>.onrender.com/app/login` y entra con la cuenta demo («Entrar con cuenta demo» o teléfono `5500000000` / PIN `1234`).
2. Toca **Cobrar**, ingresa **`0.01`** (`$0.01` MXN) y toca **Generar QR** (ese toque desbloquea el audio del navegador).
3. Paga el QR desde una app bancaria compatible con CoDi.
4. Confirma que la pantalla cambia automáticamente a **«¡Pago recibido!»** y reproduce la voz `es-MX`: *«Has recibido un pago de 0 pesos con 1 centavos. La operación fue exitosa.»*
5. Anota la evidencia real en la tabla de abajo y actualiza `Live-URL: https://<tu-servicio>.onrender.com` en `.uak/PROJECT.md` mediante un commit/PR propio.

### Evidencia del cobro real en producción

Cuenta que recibe el pago: cuenta de prueba de Pey, CLABE `012180015826225713` (se activa al instante; lo que se paga no se devuelve). [To validate: confirmar con los organizadores que se puede usar en el demo, como indica IDEA §5.]


| Campo | Valor |
|---|---|
| URL pública (`Live-URL`) | `[Pendiente de deploy en Render]` |
| Fecha y hora (CDMX) | `[Pendiente de prueba real en producción]` |
| `transactionId` | `[Pendiente de prueba real en producción]` |
| `codiQrId` | `[Pendiente de prueba real en producción]` |
| `trackingKey` (SPEI) | `[Pendiente de prueba real en producción]` |
| Latencia webhook → pantalla | `[Pendiente de medir]` |
