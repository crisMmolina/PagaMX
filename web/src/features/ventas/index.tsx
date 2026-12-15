import { PageHeader, PageLayout, Surface } from '../../lib/ui';

/** Stub: Mis ventas. PMX-007 lo implementa con datos reales. */
export default function Ventas() {
  return (
    <PageLayout>
      <PageHeader title="Mis ventas" />
      <Surface>
        <p style={{ margin: 0 }}>Todavía no hay ventas.</p>
      </Surface>
    </PageLayout>
  );
}
