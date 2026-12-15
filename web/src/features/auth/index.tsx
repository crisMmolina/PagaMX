import { PageHeader, PageLayout, Surface } from '../../lib/ui';

/** Stub: entrar con PIN. PMX-005 implementa el registro y el login real. */
export default function Login() {
  return (
    <PageLayout>
      <PageHeader title="Entrar" lead="Escribe tu PIN de 4 a 6 números." />
      <Surface>
        <p style={{ margin: 0 }}>Pantalla de PIN pendiente (PMX-005).</p>
      </Surface>
    </PageLayout>
  );
}
