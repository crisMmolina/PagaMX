import { useParams } from 'react-router-dom';
import { AmountCard, ButtonLink, PageHeader, PageLayout, StatusChip, Surface } from '../../lib/ui';

/** Pantalla fija: ¡Pago recibido! (detail). Solo se muestra «Pagado» con el webhook firmado (PMX-008). */
export default function Pagado() {
  const { id = 'demo' } = useParams();
  return (
    <PageLayout>
      <PageHeader title="¡Pago recibido!" lead="Cobro de Don José" />
      <Surface>
        <AmountCard label="Pagado con CoDi" amount="$85.00" />
        <div style={{ display: 'grid', justifyItems: 'center', gap: 16, marginTop: 24 }}>
          <StatusChip estado="pagado" />
          <p style={{ margin: 0, textAlign: 'center' }}>Has recibido un pago de 85 pesos. La operación fue exitosa.</p>
        </div>
        <div style={{ height: 24 }} />
        <ButtonLink to="/app" size="md">Listo</ButtonLink>
      </Surface>
    </PageLayout>
  );
}
