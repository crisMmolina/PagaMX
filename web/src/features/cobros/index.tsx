import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { AmountCard, Keypad, PageHeader, PageLayout, Surface, StatusChip, Button } from '../../lib/ui';
import { crearCobro, getCobro, ErrorCobro, type CobroVista } from './api';
import { montoACentavos } from './monto';

const INTERVALO_CONSULTA_MS = 2000;

/** Desbloquea la voz dentro del toque «Generar QR» (los navegadores solo dejan hablar tras un gesto del usuario). */
function desbloquearAudio() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return;
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(''));
}

function formatoMXN(centavos: number): string {
  return `$${(centavos / 100).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Nuevo cobro: monto con el teclado grande → POST /api/cobros → pantalla del QR. */
export function CobrarPage() {
  const navigate = useNavigate();
  const [monto, setMonto] = useState('0');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const onKey = (k: string) => {
    if (k === 'del') return setMonto(m => (m.length > 1 ? m.slice(0, -1) : '0'));
    setMonto(m => (m === '0' && k !== '.' ? k : m + k));
  };

  const generar = async () => {
    const centavos = montoACentavos(monto);
    if (!centavos) return setError('Escribe un monto mayor a $0.');
    desbloquearAudio();
    setError(null);
    setEnviando(true);
    try {
      const cobro = await crearCobro(centavos);
      navigate(`/app/cobro/${cobro.id}`);
    } catch (e) {
      setError(e instanceof ErrorCobro ? e.message : 'No se pudo generar el QR. Intenta de nuevo.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <PageLayout>
      <PageHeader title="Nuevo cobro" lead="Escribe el monto y genera el QR." />
      <Surface>
        <AmountCard label="Monto a cobrar" amount={`$${monto}`} />
        <div style={{ height: 24 }} />
        <Keypad onKey={onKey} />
        <div style={{ height: 24 }} />
        {error ? <p role="alert">{error}</p> : null}
        <Button size="md" onClick={generar} disabled={enviando}>
          {enviando ? 'Generando QR…' : 'Generar QR'}
        </Button>
      </Surface>
    </PageLayout>
  );
}

/** QR de cobro: dibuja el qrString de Pey, consulta cada 2 s y pasa a «¡Pago recibido!» al ver PAGADO. */
export function CobroQR() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const [cobro, setCobro] = useState<CobroVista | null>(null);
  const [src, setSrc] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    const consultar = () =>
      getCobro(id)
        .then(c => {
          if (!vivo) return;
          setCobro(c);
          setError(null);
          if (c.estado === 'PAGADO') navigate(`/app/pagado/${c.id}`);
        })
        .catch(e => {
          if (vivo) setError(e instanceof Error ? e.message : 'No se pudo consultar el cobro.');
        });
    consultar();
    const timer = setInterval(consultar, INTERVALO_CONSULTA_MS);
    return () => {
      vivo = false;
      clearInterval(timer);
    };
  }, [id, navigate]);

  useEffect(() => {
    if (!cobro?.qr_string) return;
    // The QR is drawn on a canvas, which cannot read CSS variables: read the tokens at runtime.
    const css = getComputedStyle(document.documentElement);
    const dark = css.getPropertyValue('--text').trim() || 'black';
    const light = css.getPropertyValue('--surface').trim() || 'white';
    QRCode.toDataURL(cobro.qr_string, { margin: 1, width: 200, color: { dark, light } }).then(setSrc);
  }, [cobro?.qr_string]);

  const estado = cobro?.estado === 'EXPIRADO' ? 'expirado' : cobro?.estado === 'RECHAZADO' ? 'rechazado' : 'pendiente';

  return (
    <PageLayout>
      <PageHeader title="QR de cobro" />
      <Surface>
        <div className="cobro-grid">
          <div>
            <AmountCard
              label={cobro ? `Escanea para pagar · ${cobro.concepto}` : 'Cargando cobro…'}
              amount={cobro ? formatoMXN(cobro.monto_centavos) : '$0.00'}
            />
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
              <StatusChip estado={estado} />
            </div>
            <ol style={{ marginTop: 16 }}>
              <li>Abre tu aplicación bancaria.</li>
              <li>Escanea con CoDi.</li>
              <li>Verifica y confirma tu pago.</li>
            </ol>
            {error ? <p role="alert">{error}</p> : null}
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
