import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AmountCard, ButtonLink, PageHeader, PageLayout, StatusChip, Surface } from '../../lib/ui';
import { getCobro, type CobroVista } from '../cobros/api';
import { anunciarPagoRecibido, textoPagoRecibido, type VozVoice } from '../../lib/voz';
import { formatoPago } from './pagado';

/** Voces del navegador: pueden llegar tarde, así que se leen al momento de hablar. */
function vocesDisponibles(): VozVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices().map((v) => ({ lang: v.lang, name: v.name }));
}

/** ¡Pago recibido!: muestra el cobro real (solo si el servidor lo marcó PAGADO) y lo anuncia una vez. */
export default function Pagado() {
  const { id = '' } = useParams();
  const [cobro, setCobro] = useState<CobroVista | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    getCobro(id)
      .then((c) => {
        if (vivo) setCobro(c);
      })
      .catch((e) => {
        if (vivo) setError(e instanceof Error ? e.message : 'No se pudo cargar el cobro.');
      });
    return () => {
      vivo = false;
    };
  }, [id]);

  useEffect(() => {
    if (!cobro || cobro.estado !== 'PAGADO') return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    anunciarPagoRecibido(cobro.monto_centavos, {
      voces: vocesDisponibles(),
      hablar: (texto, voz, lang) => {
        const u = new SpeechSynthesisUtterance(texto);
        u.lang = lang;
        if (voz) u.voice = window.speechSynthesis.getVoices().find((x) => x.name === voz.name) ?? null;
        window.speechSynthesis.speak(u);
      },
      vibrar: (patron) => navigator.vibrate?.(patron),
    });
  }, [cobro]);

  const pagado = cobro?.estado === 'PAGADO';
  return (
    <PageLayout>
      <PageHeader title="¡Pago recibido!" lead={cobro?.concepto ?? ''} />
      <Surface>
        {error && (
          <p role="alert" style={{ margin: 0, textAlign: 'center', color: 'var(--bad-text)' }}>{error}</p>
        )}
        {!error && !cobro && (
          <p style={{ margin: 0, textAlign: 'center', color: 'var(--text-2)' }}>Cargando cobro…</p>
        )}
        {cobro && pagado && (
          <>
            <AmountCard label="Pagado con CoDi" amount={formatoPago(cobro.monto_centavos)} />
            <div style={{ display: 'grid', justifyItems: 'center', gap: 16, marginTop: 24 }}>
              <StatusChip estado="pagado" />
              <p style={{ margin: 0, textAlign: 'center' }}>{textoPagoRecibido(cobro.monto_centavos)}</p>
            </div>
          </>
        )}
        {cobro && !pagado && (
          <div style={{ display: 'grid', justifyItems: 'center', gap: 16 }}>
            <StatusChip estado={cobro.estado === 'EXPIRADO' ? 'expirado' : 'pendiente'} />
            <p style={{ margin: 0, textAlign: 'center' }}>
              {cobro.estado === 'EXPIRADO'
                ? 'Este cobro venció sin pago. Crea uno nuevo para cobrar.'
                : 'Este cobro todavía no tiene pago. Muestra el QR al cliente.'}
            </p>
            {cobro.estado !== 'EXPIRADO' && <ButtonLink to={`/app/cobro/${cobro.id}`} variant="secondary" size="md">Ver QR</ButtonLink>}
          </div>
        )}
        <div style={{ height: 24 }} />
        <ButtonLink to="/app/cobrar" size="md">Nuevo cobro</ButtonLink>
      </Surface>
    </PageLayout>
  );
}
