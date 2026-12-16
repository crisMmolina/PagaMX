/**
 * Inicio del comerciante (IDEA §4 paso 1): saludo con el nombre del contacto, total real del día
 * desde GET /api/ventas?dia=hoy (etiquetado si incluye datos de ejemplo) y los tres botones grandes.
 * La sesión sale de GET /api/me; sin sesión, a /app/login.
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AmountCard, Button, ButtonLink, PageHeader, PageLayout, Surface } from '../../lib/ui';
import { tarjetaResumenInicio, type ResumenInicioDatos } from './resumen';
import './inicio.css';

interface ComercioPublico {
  nombre_negocio: string;
  nombre_contacto: string;
  modo_asistido: boolean;
}

type Estado = 'cargando' | 'listo' | 'error';

export default function Inicio() {
  const navigate = useNavigate();
  const [comercio, setComercio] = useState<ComercioPublico | null>(null);
  const [resumen, setResumen] = useState<ResumenInicioDatos | null>(null);
  const [estado, setEstado] = useState<Estado>('cargando');

  useEffect(() => {
    let vivo = true;
    async function cargar() {
      try {
        const res = await fetch('/api/me', { credentials: 'include' });
        if (!vivo) return;
        if (res.status === 401) {
          navigate('/app/login', { replace: true });
          return;
        }
        if (!res.ok) {
          setEstado('error');
          return;
        }
        const datos = (await res.json()) as { comercio: ComercioPublico };
        if (!vivo) return;
        setComercio(datos.comercio);
        setEstado('listo');

        const ventasRes = await fetch('/api/ventas?dia=hoy', { credentials: 'include' }).catch(() => null);
        if (!vivo || !ventasRes?.ok) return;
        const ventas = (await ventasRes.json().catch(() => null)) as ResumenInicioDatos | null;
        if (vivo && ventas) setResumen(ventas);
      } catch {
        if (vivo) setEstado('error');
      }
    }
    void cargar();
    return () => { vivo = false; };
  }, [navigate]);

  async function salir() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => undefined);
    navigate('/app/login', { replace: true });
  }

  if (estado === 'cargando') {
    return (
      <PageLayout>
        <PageHeader title="PagaMX" />
        <Surface>
          <p className="inicio__nota">Cargando tu sesión…</p>
        </Surface>
      </PageLayout>
    );
  }

  if (estado === 'error' || !comercio) {
    return (
      <PageLayout>
        <PageHeader title="No pudimos abrir tu sesión" />
        <Surface>
          <p className="inicio__nota">Revisa tu internet y vuelve a intentar.</p>
          <div className="inicio__acciones">
            <Button onClick={() => window.location.reload()}>Reintentar</Button>
            <Button variant="secondary" onClick={() => void salir()}>Salir</Button>
          </div>
        </Surface>
      </PageLayout>
    );
  }

  const tarjeta = tarjetaResumenInicio(resumen);

  return (
    <PageLayout>
      <PageHeader title={`Bienvenido, ${comercio.nombre_contacto}`} lead={comercio.nombre_negocio} />
      {comercio.modo_asistido && (
        <p className="inicio__modo">
          <span className="chip">Modo asistido · activo</span>
        </p>
      )}
      <Surface>
        <AmountCard label={tarjeta.label} amount={tarjeta.amount} />
        <div className="inicio__acciones">
          <ButtonLink to="/app/cobrar">Cobrar</ButtonLink>
          <ButtonLink to="/app/ventas?efectivo=1" variant="secondary">Registrar efectivo</ButtonLink>
          <ButtonLink to="/app/ventas" variant="secondary">Mis ventas</ButtonLink>
        </div>
      </Surface>
      <p className="inicio__salir">
        <Button variant="secondary" size="sm" onClick={() => void salir()}>Salir</Button>
      </p>
    </PageLayout>
  );
}
