/**
 * Inicio del comerciante (IDEA §4 paso 1): saludo con el nombre del contacto, el cobrado de hoy
 * (día de ejemplo, etiquetado) y los tres botones grandes. La sesión sale de GET /api/me; sin
 * sesión, a /app/login. El modo asistido es el de por defecto (se ve, no se configura aquí).
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AmountCard, Button, ButtonLink, PageHeader, PageLayout, Surface } from '../../lib/ui';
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

  return (
    <PageLayout>
      <PageHeader title={`Bienvenido, ${comercio.nombre_contacto}`} lead={comercio.nombre_negocio} />
      {comercio.modo_asistido && (
        <p className="inicio__modo">
          <span className="chip">Modo asistido · activo</span>
        </p>
      )}
      <Surface>
        <AmountCard label="Cobrado hoy · datos de ejemplo" amount="$2,575.00" />
        <div className="inicio__acciones">
          <ButtonLink to="/app/cobrar">Cobrar</ButtonLink>
          <ButtonLink to="/app/ventas" variant="secondary">Registrar efectivo</ButtonLink>
          <ButtonLink to="/app/ventas" variant="secondary">Mis ventas</ButtonLink>
        </div>
      </Surface>
      <p className="inicio__salir">
        <Button variant="secondary" size="sm" onClick={() => void salir()}>Salir</Button>
      </p>
    </PageLayout>
  );
}
