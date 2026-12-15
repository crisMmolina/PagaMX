// Implementación Postgres de Repo. Errores UNIQUE (SQLSTATE 23505) -> DuplicateKeyError.
import type { Pool } from 'pg';
import type { Repo } from '../contract/ports.js';
import { DuplicateKeyError } from '../contract/errors.js';
import type {
  Cobro, Comercio, EventoWebhook, NuevaVenta, NuevoCobro, NuevoComercio,
  NuevoEventoWebhook, NuevoPagoCodi, PagoCodi, ResumenDia, Venta,
} from '../contract/types.js';
import { TZ_DIA } from '../contract/money.js';

type Fila = Record<string, unknown>;

async function run<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    const e = err as { code?: string; constraint?: string };
    if (e.code === '23505') throw new DuplicateKeyError(e.constraint ?? 'unique');
    throw err;
  }
}

const aComercio = (r: Fila): Comercio => r as unknown as Comercio;
const aCobro = (r: Fila): Cobro => ({ ...(r as unknown as Cobro), expira_en: new Date(r.expira_en as string) });
const aPago = (r: Fila): PagoCodi => r as unknown as PagoCodi;
const aEvento = (r: Fila): EventoWebhook => r as unknown as EventoWebhook;
const aVenta = (r: Fila): Venta => r as unknown as Venta;

export class PgRepo implements Repo {
  constructor(private readonly pool: Pool) {}

  private async one<T>(sql: string, params: unknown[], map: (r: Fila) => T): Promise<T | null> {
    const { rows } = await this.pool.query(sql, params);
    return rows[0] ? map(rows[0]) : null;
  }
  private async many<T>(sql: string, params: unknown[], map: (r: Fila) => T): Promise<T[]> {
    const { rows } = await this.pool.query(sql, params);
    return rows.map(map);
  }

  insertComercio(c: NuevoComercio): Promise<Comercio> {
    return run(() => this.one(
      `INSERT INTO comercios (nombre_negocio, nombre_contacto, telefono, pin_hash, giro, modo_asistido, pey_bank_account_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [c.nombre_negocio, c.nombre_contacto, c.telefono, c.pin_hash, c.giro, c.modo_asistido, c.pey_bank_account_id],
      aComercio,
    ) as Promise<Comercio>);
  }
  getComercio(id: string) {
    return this.one(`SELECT * FROM comercios WHERE id = $1`, [id], aComercio);
  }
  getComercioPorTelefono(telefono: string) {
    return this.one(`SELECT * FROM comercios WHERE telefono = $1`, [telefono], aComercio);
  }

  insertCobro(c: NuevoCobro): Promise<Cobro> {
    return run(() => this.one(
      `INSERT INTO cobros (comercio_id, monto_centavos, concepto, num_ref, pey_qr_id, qr_string, expiration_s, expira_en)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [c.comercio_id, c.monto_centavos, c.concepto, c.num_ref, c.pey_qr_id, c.qr_string, c.expiration_s, c.expira_en],
      aCobro,
    ) as Promise<Cobro>);
  }
  getCobro(id: string) {
    return this.one(`SELECT * FROM cobros WHERE id = $1`, [id], aCobro);
  }
  getCobroPorQrId(peyQrId: string) {
    return this.one(`SELECT * FROM cobros WHERE pey_qr_id = $1`, [peyQrId], aCobro);
  }
  listCobros(comercioId: string) {
    return this.many(`SELECT * FROM cobros WHERE comercio_id = $1 ORDER BY creado_en DESC`, [comercioId], aCobro);
  }
  actualizarCobro(id: string, cambios: Parameters<Repo['actualizarCobro']>[1]): Promise<Cobro> {
    const COLUMNAS_ACTUALIZABLES = ['estado', 'pagado_en', 'pey_qr_id', 'qr_string'] as const;
    const campos = Object.entries(cambios).filter(([k, v]) =>
      v !== undefined && (COLUMNAS_ACTUALIZABLES as readonly string[]).includes(k));
    if (campos.length !== Object.keys(cambios).filter((k) => cambios[k as keyof typeof cambios] !== undefined).length) {
      throw new Error('actualizarCobro: columna no permitida');
    }
    if (campos.length === 0) throw new Error('actualizarCobro: sin cambios');
    const sets = campos.map(([k], i) => `${k} = $${i + 2}`).join(', ');
    return run(() => this.one(
      `UPDATE cobros SET ${sets} WHERE id = $1 RETURNING *`,
      [id, ...campos.map(([, v]) => v)],
      aCobro,
    ) as Promise<Cobro>);
  }

  insertPagoCodi(p: NuevoPagoCodi): Promise<PagoCodi> {
    return run(() => this.one(
      `INSERT INTO pagos_codi (transaction_id, cobro_id, pey_qr_id, monto_centavos, date_paid, num_ref, tracking_key, bank_code, es_adicional, requiere_revision)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [p.transaction_id, p.cobro_id, p.pey_qr_id, p.monto_centavos, p.date_paid, p.num_ref, p.tracking_key, p.bank_code, p.es_adicional, p.requiere_revision],
      aPago,
    ) as Promise<PagoCodi>);
  }
  listPagosCodi(cobroId: string) {
    return this.many(`SELECT * FROM pagos_codi WHERE cobro_id = $1 ORDER BY date_paid`, [cobroId], aPago);
  }

  insertEventoWebhook(e: NuevoEventoWebhook): Promise<EventoWebhook> {
    return run(() => this.one(
      `INSERT INTO eventos_webhook (webhook_id, tipo, firma_valida, payload) VALUES ($1,$2,$3,$4) RETURNING *`,
      [e.webhook_id, e.tipo, e.firma_valida, JSON.stringify(e.payload)],
      aEvento,
    ) as Promise<EventoWebhook>);
  }
  async marcarEventoProcesado(webhookId: string, procesadoEn: Date): Promise<void> {
    await this.pool.query(`UPDATE eventos_webhook SET procesado_en = $2 WHERE webhook_id = $1`, [webhookId, procesadoEn]);
  }

  insertVenta(v: NuevaVenta): Promise<Venta> {
    return run(() => this.one(
      `INSERT INTO ventas (comercio_id, metodo, monto_centavos, cobro_id, transaction_id, client_uuid, registrada_en, origen)
       VALUES ($1,$2,$3,$4,$5,$6, COALESCE($7::timestamptz, now()), $8) RETURNING *`,
      [v.comercio_id, v.metodo, v.monto_centavos, v.cobro_id, v.transaction_id, v.client_uuid, v.registrada_en ?? null, v.origen],
      aVenta,
    ) as Promise<Venta>);
  }
  listVentas(comercioId: string, fecha: string) {
    return this.many(
      `SELECT * FROM ventas WHERE comercio_id = $1 AND (registrada_en AT TIME ZONE '${TZ_DIA}')::date = $2::date
       ORDER BY registrada_en`,
      [comercioId, fecha],
      aVenta,
    );
  }

  async resumenDia(comercioId: string, fecha: string): Promise<ResumenDia> {
    // Sumas exactas en centavos; pct_efectivo redondeado a 1 decimal; pct_codi = 100 - pct_efectivo.
    const { rows } = await this.pool.query(
      `WITH d AS (
         SELECT metodo, monto_centavos FROM ventas
         WHERE comercio_id = $1 AND (registrada_en AT TIME ZONE '${TZ_DIA}')::date = $2::date
       ), t AS (
         SELECT
           COALESCE(SUM(monto_centavos),0)::int AS total,
           COALESCE(SUM(monto_centavos) FILTER (WHERE metodo='EFECTIVO'),0)::int AS efectivo,
           COALESCE(SUM(monto_centavos) FILTER (WHERE metodo='CODI'),0)::int AS codi,
           COUNT(*)::int AS num_ventas,
           COUNT(*) FILTER (WHERE metodo='CODI')::int AS num_digitales
         FROM d
       )
       SELECT total, efectivo, codi, num_ventas, num_digitales,
         CASE WHEN total = 0 THEN 0 ELSE ROUND(efectivo * 1000.0 / total) / 10 END AS pct_efectivo
       FROM t`,
      [comercioId, fecha],
    );
    const r = rows[0];
    const pctEf = Number(r.pct_efectivo);
    return {
      fecha,
      total: r.total,
      efectivo: r.efectivo,
      codi: r.codi,
      pct_efectivo: pctEf,
      pct_codi: r.total === 0 ? 0 : Math.round((100 - pctEf) * 10) / 10,
      num_ventas: r.num_ventas,
      num_digitales: r.num_digitales,
    };
  }
}
