-- PagaMX · esquema inicial (IDEA.md §6). Montos en centavos enteros. Día = America/Mexico_City.
-- Idempotencia: webhook_id, transaction_id y client_uuid son UNIQUE (aquí PK o UNIQUE).

CREATE TABLE IF NOT EXISTS comercios (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre_negocio    text NOT NULL,
  nombre_contacto   text NOT NULL,
  telefono          text NOT NULL UNIQUE,
  pin_hash          text NOT NULL,
  giro              text,
  modo_asistido     boolean NOT NULL DEFAULT true,
  pey_bank_account_id text,
  creado_en         timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cobros (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  comercio_id     uuid NOT NULL REFERENCES comercios(id),
  monto_centavos  integer NOT NULL CHECK (monto_centavos > 0),
  concepto        text NOT NULL CHECK (char_length(concepto) <= 40),
  num_ref         text NOT NULL CHECK (num_ref ~ '^[0-9]{1,7}$'),
  pey_qr_id       text UNIQUE,
  qr_string       text,
  expiration_s    integer NOT NULL CHECK (expiration_s >= 360),
  expira_en       timestamptz NOT NULL,
  estado          text NOT NULL DEFAULT 'PENDIENTE'
                  CHECK (estado IN ('PENDIENTE','PAGADO','RECHAZADO','EXPIRADO')),
  creado_en       timestamptz NOT NULL DEFAULT now(),
  pagado_en       timestamptz
);
CREATE INDEX IF NOT EXISTS cobros_comercio_creado ON cobros (comercio_id, creado_en);

CREATE TABLE IF NOT EXISTS pagos_codi (
  transaction_id  text PRIMARY KEY,
  cobro_id        uuid REFERENCES cobros(id),
  pey_qr_id       text NOT NULL,
  monto_centavos  integer NOT NULL CHECK (monto_centavos > 0),
  date_paid       timestamptz NOT NULL,
  num_ref         text NOT NULL,
  tracking_key    text,
  bank_code       text,
  es_adicional    boolean NOT NULL DEFAULT false,
  requiere_revision boolean NOT NULL DEFAULT false,
  recibido_en     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pagos_codi_cobro ON pagos_codi (cobro_id);

CREATE TABLE IF NOT EXISTS eventos_webhook (
  webhook_id    text PRIMARY KEY,
  tipo          text NOT NULL,
  firma_valida  boolean NOT NULL,
  payload       jsonb NOT NULL DEFAULT '{}'::jsonb,  -- sin datos sensibles (CLABE completa fuera)
  recibido_en   timestamptz NOT NULL DEFAULT now(),
  procesado_en  timestamptz
);

CREATE TABLE IF NOT EXISTS ventas (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  comercio_id     uuid NOT NULL REFERENCES comercios(id),
  metodo          text NOT NULL CHECK (metodo IN ('EFECTIVO','CODI')),
  monto_centavos  integer NOT NULL CHECK (monto_centavos > 0),
  cobro_id        uuid REFERENCES cobros(id),
  transaction_id  text UNIQUE REFERENCES pagos_codi(transaction_id),
  client_uuid     uuid NOT NULL UNIQUE,
  registrada_en   timestamptz NOT NULL DEFAULT now(),
  origen          text NOT NULL CHECK (origen IN ('app','offline_sync','demo_data'))
);
CREATE INDEX IF NOT EXISTS ventas_comercio_registrada ON ventas (comercio_id, registrada_en);
