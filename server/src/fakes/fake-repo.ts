// Repo en memoria con las MISMAS restricciones UNIQUE que la base (idempotencia por DB).
import { randomUUID } from 'node:crypto';
import type { Repo } from '../contract/ports.js';
import { DuplicateKeyError } from '../contract/errors.js';
import { diaMexico, porcentajes } from '../contract/money.js';
import type {
  Cobro, Comercio, EventoWebhook, NuevaVenta, NuevoCobro, NuevoComercio,
  NuevoEventoWebhook, NuevoPagoCodi, PagoCodi, ResumenDia, Venta,
} from '../contract/types.js';

export class FakeRepo implements Repo {
  private comercios = new Map<string, Comercio>();
  private cobros = new Map<string, Cobro>();
  private pagos = new Map<string, PagoCodi>();
  private eventos = new Map<string, EventoWebhook>();
  private ventas: Venta[] = [];

  async insertComercio(c: NuevoComercio): Promise<Comercio> {
    if ([...this.comercios.values()].some((x) => x.telefono === c.telefono)) {
      throw new DuplicateKeyError('comercios_telefono_key');
    }
    const row: Comercio = { ...c, id: randomUUID(), creado_en: new Date() };
    this.comercios.set(row.id, row);
    return row;
  }
  async getComercio(id: string) { return this.comercios.get(id) ?? null; }
  async getComercioPorTelefono(telefono: string) {
    return [...this.comercios.values()].find((c) => c.telefono === telefono) ?? null;
  }

  async insertCobro(c: NuevoCobro): Promise<Cobro> {
    if (c.pey_qr_id && [...this.cobros.values()].some((x) => x.pey_qr_id === c.pey_qr_id)) {
      throw new DuplicateKeyError('cobros_pey_qr_id_key');
    }
    const row: Cobro = { ...c, id: randomUUID(), estado: 'PENDIENTE', creado_en: new Date(), pagado_en: null };
    this.cobros.set(row.id, row);
    return row;
  }
  async getCobro(id: string) { return this.cobros.get(id) ?? null; }
  async getCobroPorQrId(peyQrId: string) {
    return [...this.cobros.values()].find((c) => c.pey_qr_id === peyQrId) ?? null;
  }
  async listCobros(comercioId: string) {
    return [...this.cobros.values()].filter((c) => c.comercio_id === comercioId);
  }
  async actualizarCobro(id: string, cambios: Parameters<Repo['actualizarCobro']>[1]): Promise<Cobro> {
    const actual = this.cobros.get(id);
    if (!actual) throw new Error(`cobro no existe: ${id}`);
    if (cambios.pey_qr_id && cambios.pey_qr_id !== actual.pey_qr_id
      && [...this.cobros.values()].some((x) => x.pey_qr_id === cambios.pey_qr_id)) {
      throw new DuplicateKeyError('cobros_pey_qr_id_key');
    }
    const row = { ...actual, ...cambios };
    this.cobros.set(id, row);
    return row;
  }

  async insertPagoCodi(p: NuevoPagoCodi): Promise<PagoCodi> {
    if (this.pagos.has(p.transaction_id)) throw new DuplicateKeyError('pagos_codi_pkey');
    const row: PagoCodi = { ...p, recibido_en: new Date() };
    this.pagos.set(p.transaction_id, row);
    return row;
  }
  async listPagosCodi(cobroId: string) {
    return [...this.pagos.values()].filter((p) => p.cobro_id === cobroId);
  }

  async insertEventoWebhook(e: NuevoEventoWebhook): Promise<EventoWebhook> {
    if (this.eventos.has(e.webhook_id)) throw new DuplicateKeyError('eventos_webhook_pkey');
    const row: EventoWebhook = { ...e, recibido_en: new Date(), procesado_en: null };
    this.eventos.set(e.webhook_id, row);
    return row;
  }
  async marcarEventoProcesado(webhookId: string, procesadoEn: Date): Promise<void> {
    const e = this.eventos.get(webhookId);
    if (e) this.eventos.set(webhookId, { ...e, procesado_en: procesadoEn });
  }

  async insertVenta(v: NuevaVenta): Promise<Venta> {
    if (this.ventas.some((x) => x.client_uuid === v.client_uuid)) throw new DuplicateKeyError('ventas_client_uuid_key');
    if (v.transaction_id && this.ventas.some((x) => x.transaction_id === v.transaction_id)) {
      throw new DuplicateKeyError('ventas_transaction_id_key');
    }
    const row: Venta = { ...v, id: randomUUID(), registrada_en: v.registrada_en ?? new Date() };
    this.ventas.push(row);
    return row;
  }
  async listVentas(comercioId: string, fecha: string) {
    return this.ventas.filter((v) => v.comercio_id === comercioId && diaMexico(v.registrada_en) === fecha);
  }

  async resumenDia(comercioId: string, fecha: string): Promise<ResumenDia> {
    const ventas = await this.listVentas(comercioId, fecha);
    const suma = (m: Venta['metodo']) => ventas.filter((v) => v.metodo === m).reduce((a, v) => a + v.monto_centavos, 0);
    const efectivo = suma('EFECTIVO');
    const codi = suma('CODI');
    const total = efectivo + codi;
    return {
      fecha, total, efectivo, codi,
      ...porcentajes(efectivo, total),
      num_ventas: ventas.length,
      num_digitales: ventas.filter((v) => v.metodo === 'CODI').length,
    };
  }
}
