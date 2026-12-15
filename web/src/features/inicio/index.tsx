import { Link } from 'react-router-dom';
import { Button, PageHeader, PageLayout, Surface } from '../../lib/ui';

/** Pantalla fija: Inicio (flow). El modo asistido es el de por defecto; PMX-005 pone la sesión real. */
export default function Inicio() {
  return (
    <PageLayout>
      <PageHeader title="Bienvenido, Don José" lead="Frutas y verduras Don José" />
      <Surface>
        <div style={{ display: 'grid', gap: 16 }}>
          <Link to="/app/cobrar" className="btn btn--md btn--primary" style={{ textDecoration: 'none' }}>Cobrar</Link>
          <Button size="md" variant="secondary">Registrar efectivo</Button>
          <Link to="/app/ventas" className="btn btn--md btn--secondary" style={{ textDecoration: 'none' }}>Mis ventas</Link>
        </div>
      </Surface>
    </PageLayout>
  );
}
