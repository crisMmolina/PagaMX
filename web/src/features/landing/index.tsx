import { Link } from 'react-router-dom';
import { ButtonLink } from '../../lib/ui';

/** Stub de la landing (`/`). La tarea de landing la reemplaza con la variante ganadora (R1 · v1). */
export default function Landing() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', alignContent: 'center', justifyItems: 'start', gap: 24, padding: 24 }}>
      <h1 style={{ fontSize: 'var(--fs-56)' }}>Cobra con QR desde tu celular, sin terminal.</h1>
      <ButtonLink to="/app/login" size="md">Prueba la demo</ButtonLink>
      <Link to="/app" style={{ color: 'var(--text-2)' }}>Ver la app</Link>
    </main>
  );
}
