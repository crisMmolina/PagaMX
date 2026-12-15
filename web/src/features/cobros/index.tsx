import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { AmountCard, Keypad, PageHeader, PageLayout, Surface, StatusChip, Button, ButtonLink } from '../../lib/ui';

/** Pantalla fija: monto del cobro (teclado numérico). PMX-006 lo conecta a la API de Pey. */
export function CobrarPage() {
  const [monto, setMonto] = useState('0');
  const onKey = (k: string) => {
    if (k === 'del') return setMonto(m => (m.length > 1 ? m.slice(0, -1) : '0'));
    setMonto(m => (m === '0' && k !== '.' ? k : m + k));
  };
  return (
    <PageLayout>
      <PageHeader title="Nuevo cobro" lead="Escribe el monto y genera el QR." />
      <Surface>
        <AmountCard label="Monto a cobrar" amount={`$${monto}`} />
        <div style={{ height: 24 }} />
        <Keypad onKey={onKey} />
        <div style={{ height: 24 }} />
        <ButtonLink to="/app/cobro/demo" size="md">Generar QR</ButtonLink>
      </Surface>
    </PageLayout>
  );
}

/** Pantalla fija: QR de cobro (detail). Muestra el QR y el estado del cobro. */
export function CobroQR() {
  const { id = 'demo' } = useParams();
  const [src, setSrc] = useState<string>('');
  useEffect(() => {
    QRCode.toDataURL(`pagamx:cobro:${id}`, { margin: 1, width: 200, color: { dark: '#252E29', light: '#FFFFFF' } }).then(setSrc); // design-lint: ok — QR print pair, canvas cannot read CSS vars
  }, [id]);
  return (
    <PageLayout>
      <PageHeader title="QR de cobro" />
      <Surface>
        <AmountCard label="Cobro de Don José" amount="$85.00" />
        <svg className="route" viewBox="0 0 360 56" aria-hidden="true"><path d="M8 40 H120 V16 H250 V40 H352" /><circle className="route__dot" cx="8" cy="40" r="6" /><circle className="route__end" cx="352" cy="40" r="8" /></svg>
        <div style={{ display: 'grid', justifyItems: 'center', gap: 16, marginTop: 24 }}>
          {src ? <img src={src} alt="QR de cobro CoDi" width={200} height={200} /> : null}
          <StatusChip estado="pendiente" />
        </div>
        <div style={{ height: 24 }} />
        <Button size="md" variant="secondary">Repetir aviso</Button>
      </Surface>
    </PageLayout>
  );
}
