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

/** Pantalla fija: QR de cobro (detail). Mapa de la ruta del cobro, el QR y el estado. */
export function CobroQR() {
  const { id = 'demo' } = useParams();
  const [src, setSrc] = useState<string>('');
  useEffect(() => {
    // The QR is drawn on a canvas, which cannot read CSS variables: read the tokens at runtime.
    const css = getComputedStyle(document.documentElement);
    const dark = css.getPropertyValue('--text').trim() || 'black';
    const light = css.getPropertyValue('--surface').trim() || 'white';
    QRCode.toDataURL(`pagamx:cobro:${id}`, { margin: 1, width: 200, color: { dark, light } }).then(setSrc);
  }, [id]);
  return (
    <PageLayout>
      <PageHeader title="QR de cobro" />
      <Surface>
        <div className="cobro-grid">
          <div>
            <AmountCard label="Cobro de Don José" amount="$85.00" />
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
              <StatusChip estado="pendiente" />
            </div>
            <div style={{ height: 24 }} />
            <Button size="md" variant="secondary">Repetir aviso</Button>
          </div>
          <div className="cobro-visual">
            <svg className="map" viewBox="0 0 420 160" role="img" aria-label="Mapa: del puesto de Don José al comprador por la misma calle">
              <path className="street" d="M0 40 H420 M0 120 H420 M80 0 V160 M260 0 V160 M340 0 V160" />
              <path className="route-line" d="M80 120 H180 V40 H340" />
              <circle className="pin" cx="80" cy="120" r="9" />
              <circle className="pin-end" cx="340" cy="40" r="9" />
              <text x="96" y="148">Tu puesto</text>
              <text x="252" y="26">Comprador</text>
            </svg>
            {src ? <img src={src} alt="QR de cobro CoDi" width={200} height={200} /> : null}
          </div>
        </div>
      </Surface>
    </PageLayout>
  );
}
