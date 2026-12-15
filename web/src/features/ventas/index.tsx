import { useEffect, useState } from 'react';
import { AmountCard, Button, ButtonLink, PageHeader, PageLayout, StatusChip, Surface } from '../../lib/ui';
import { estadoChip, etiquetaMetodo, formatMXN, horaMexico, type EstadoApi } from './resumen';

const LIMITE_HISTORIAL = 8;

interface Venta {
  id: string;
  metodo: 'EFECTIVO' | 'CODI';
  monto_centavos: number;
  registrada_en: string;
  origen: 'app' | 'offline_sync' | 'demo_data';
  cobro_estado: EstadoApi | null;
}
interface Resumen {
  fecha: string;
  total: number;
  efectivo: number;
  codi: number;
  pct_efectivo: number;
  pct_codi: number;
  num_ventas: number;
  num_digitales: number;
}

/** Mis ventas (dashboard): total del día, barra efectivo vs CoDi e historial con el estado de cada cobro. */
export default function Ventas() {
  const [datos, setDatos] = useState<{ resumen: Resumen; historial: Venta[] } | null>(null);
  const [error, setError] = useState(false);
  const [intento, setIntento] = useState(0);
  const [verTodas, setVerTodas] = useState(false);

  useEffect(() => {
    setError(false);
    setDatos(null);
    fetch('/api/ventas?dia=hoy', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(setDatos)
      .catch(() => setError(true));
  }, [intento]);

  if (error) {
    return (
      <PageLayout>
        <PageHeader title="Mis ventas" />
        <Surface>
          <p style={{ margin: '0 0 16px' }}>No pudimos cargar las ventas de hoy.</p>
          <Button size="md" variant="secondary" onClick={() => setIntento((n) => n + 1)}>Reintentar</Button>
        </Surface>
      </PageLayout>
    );
  }
  if (!datos) {
    return (
      <PageLayout>
        <PageHeader title="Mis ventas" />
        <Surface aria-busy="true">
          <div aria-hidden style={{ display: 'grid', gap: 12 }}>
            <div style={{ height: 40, width: '60%', borderRadius: 8, background: 'var(--border)' }} />
            <div style={{ height: 16, borderRadius: 8, background: 'var(--border)' }} />
            <div style={{ height: 16, width: '80%', borderRadius: 8, background: 'var(--border)' }} />
          </div>
          <p style={{ margin: '16px 0 0', color: 'var(--text-2)' }}>Cargando las ventas de hoy…</p>
        </Surface>
      </PageLayout>
    );
  }

  const { resumen, historial } = datos;
  const hayDemo = historial.some((v) => v.origen === 'demo_data');
  return (
    <PageLayout>
      <PageHeader title="Mis ventas" lead={`${resumen.num_ventas} ventas · ${resumen.num_digitales} digitales`} />
      <Surface>
        <AmountCard label={hayDemo ? 'Total del día · Datos de ejemplo' : 'Total del día'} amount={formatMXN(resumen.total)} />
        <div
          role="img"
          aria-label={`Efectivo ${resumen.pct_efectivo} %, CoDi ${resumen.pct_codi} %`}
          style={{ display: 'flex', height: 24, borderRadius: 8, overflow: 'hidden', margin: '16px 0 12px', border: '1px solid var(--border)' }}
        >
          <div style={{ width: `${resumen.pct_efectivo}%`, background: 'var(--accent)' }} />
          <div style={{ width: `${resumen.pct_codi}%`, background: 'var(--warn)' }} />
        </div>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: '8px 24px', fontVariantNumeric: 'tabular-nums' }}>
          <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span aria-hidden style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--accent)' }} />
            Efectivo {resumen.pct_efectivo} % · {formatMXN(resumen.efectivo)}
          </li>
          <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span aria-hidden style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--warn)' }} />
            CoDi {resumen.pct_codi} % · {formatMXN(resumen.codi)}
          </li>
        </ul>
      </Surface>
      <div style={{ height: 24 }} />
      <Surface>
        <h2 style={{ margin: '0 0 12px', fontSize: 20 }}>Historial</h2>
        {historial.length === 0 && (
          <div>
            <p style={{ margin: '0 0 16px' }}>Aún no hay ventas hoy. Registra la primera para verla aquí.</p>
            <ButtonLink to="/app/cobrar" variant="secondary">Cobrar</ButtonLink>
          </div>
        )}
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 12 }}>
          {(verTodas ? historial : historial.slice(0, LIMITE_HISTORIAL)).map((v) => {
            const chip = estadoChip(v.cobro_estado);
            return (
              <li key={v.id} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <span>
                  {etiquetaMetodo(v.metodo)}
                  <small style={{ display: 'block', color: 'var(--text-2)' }}>{horaMexico(v.registrada_en)}</small>
                </span>
                <span style={{ fontVariantNumeric: 'tabular-nums' }}>{formatMXN(v.monto_centavos)}</span>
                {chip && <StatusChip estado={chip} />}
              </li>
            );
          })}
        </ul>
        {historial.length > LIMITE_HISTORIAL && (
          <div style={{ marginTop: 16 }}>
            <Button size="md" variant="secondary" onClick={() => setVerTodas((v) => !v)}>
              {verTodas ? 'Ver menos' : `Ver todas (${historial.length})`}
            </Button>
          </div>
        )}
      </Surface>
    </PageLayout>
  );
}
