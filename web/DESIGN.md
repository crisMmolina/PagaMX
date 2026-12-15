# DESIGN · PagaMX

> Written by `/uak-design-lock` from the direction the human picked by looking (R1 · v1; v5 was the second pick and its cut-paper accent was not borrowed, to keep the lock lean). Every field is required: `uak lint` fails a DESIGN.md that leaves one as a placeholder. Global changes after the lock need a human decision.

## Direction
- Name: `Tianguis en mapa` · Intent: un cobro se ve como una ruta en un mapa de calles: el QR sale de la tienda y la confirmación del pago regresa por la misma ruta.
- The one memorable element: la ruta de cobro en el mapa de calles (la trama del tianguis) en el hero y en la pantalla de QR; todo lo demás es calmo y plano.
- References: `web/public/design-lock/refs/` (ninguna dada todavía; la base son las capturas de R1 en `.uak/design/rounds/R1/v1/` y `v5/`).

## Type
- Families: display `Urbanist` (700) · body `Nunito Sans` (400, 600). Dos caras, ninguna es Inter, Roboto, Arial ni Geist.
- Scale (px, ratio ≥ 1.25, 6 steps at most): `14 / 16 / 20 / 28 / 40 / 56`
- Body: `16-18` px · line height `1.5` · hero display `40-56` px (clamp) · tabular figures para montos: sí (`font-variant-numeric: tabular-nums`)

## Space and shape
- Spacing scale (px): `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64` (use 3-4 steps per screen)
- Radius family: `8 / 16 / 24` · elevation: one level (`--shadow-1`), hairlines `1px var(--border)`
- Content width `1200` px · side panel `360-420` px
- Targets: botones y teclas ≥ 48 px de alto; primarios 52 px.

## Color (tokens in the stack's tokens file: STACK.md `## UI paths`)
| Token | Value | Job |
|---|---|---|
| `--bg` | `#F4F8F6` | page |
| `--surface` | `#FFFFFF` | the one container level |
| `--text` / `--text-2` | `#252E29` / `#536760` | body / secondary |
| `--accent` | `#087B58` | the primary action and the brand moment, nothing else |
| `--accent-ink` | `#FFFFFF` | text on the accent (contrast ≥ 4.5:1) |
| `--ok` / `--warn` / `--bad` | `#087B58` / `#946716` / `#B0443C` | data states only |
| `--ok-text` / `--warn-text` / `--bad-text` | `#06573F` / `#6B4A0F` / `#8A2F28` | text on each state tint (≥ 4.5:1) |
| `--expired` | `#536760` | estado Expirado |
| `--border` | `#D8E5DE` | hairlines |
Disabled: un primario deshabilitado es un relleno gris (`--border`) con texto `--text-2`, nunca el acento con opacidad.

## Shell (owned by the design lock task)
- `AppShell` · `NavBar` (marca, segmentado para las vistas: Inicio, Cobrar, Ventas; 3 entradas) · `PageHeader` · `PageLayout`
- At 390 wide: la barra de navegación queda abajo, fija, con los tres destinos de texto grande.

## Screens: one recipe and one hero each
| Screen | Recipe (skill `product-ui` §2) | Hero |
|---|---|---|
| Inicio (`/app`) | flow | tres botones grandes: Cobrar, Registrar efectivo, Mis ventas |
| QR de cobro (`/app/cobro/:id`) | detail | el QR con el monto encima, en la ruta del mapa |
| ¡Pago recibido! (`/app/pagado/:id`) | detail | el monto y el chip Pagado, con la confirmación por voz |
| Landing (`/`) | `landing-story` | la ruta del cobro en el mapa, con el botón «Prueba la demo» |

## AI tells we refuse
- A colored side stripe on rows or cards · a card inside a card · a grid of equal boxes
- Purple-blue gradients, glass on every surface, emoji as icons, tracked-out uppercase eyebrows over every heading
- Three equal pricing or feature cards · every label in the same weight · `demo:`, `undefined` or raw IDs on screen
- Texto sobre la imagen del mapa sin contraste; etiquetas en mayúsculas; un '→' al final de cada botón
