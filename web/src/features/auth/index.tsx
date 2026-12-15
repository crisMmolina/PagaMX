/**
 * Entrar con PIN o crear cuenta (IDEA §4 paso 1). Pantalla fuera del AppShell: es la puerta a la app.
 * Una sola acción principal por estado, campos grandes y el error justo debajo del formulario.
 */
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, PageHeader, PageLayout, Surface } from '../../lib/ui';
import { mensajeDeError, normalizarTelefono, telefonoValido, validarPin } from './pin';
import './auth.css';

type Modo = 'login' | 'registro';

interface ComercioPublico {
  nombre_contacto: string;
}

export default function Login() {
  const navigate = useNavigate();
  const [modo, setModo] = useState<Modo>('login');
  const [telefono, setTelefono] = useState('');
  const [pin, setPin] = useState('');
  const [nombreNegocio, setNombreNegocio] = useState('');
  const [nombreContacto, setNombreContacto] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    const tel = normalizarTelefono(telefono);
    if (!telefonoValido(tel)) {
      setError('Escribe tu teléfono de 10 dígitos.');
      return;
    }
    if (!validarPin(pin)) {
      setError('El PIN es de 4 a 6 números.');
      return;
    }
    setEnviando(true);
    setError('');
    try {
      const cuerpo = modo === 'login'
        ? { telefono: tel, pin }
        : { telefono: tel, pin, nombre_negocio: nombreNegocio, nombre_contacto: nombreContacto };
      const res = await fetch(`/api/auth/${modo}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(cuerpo),
      });
      if (!res.ok) {
        const datos = (await res.json().catch(() => ({}))) as { error?: string };
        setError(datos.error === 'telefono_ya_registrado'
          ? 'Ese teléfono ya tiene cuenta. Entra con tu PIN.'
          : mensajeDeError(res.status));
        return;
      }
      const datos = (await res.json()) as { comercio: ComercioPublico };
      navigate('/app', { replace: true, state: { contacto: datos.comercio.nombre_contacto } });
    } catch {
      setError(mensajeDeError(0));
    } finally {
      setEnviando(false);
    }
  }

  async function entrarConDemo() {
    setEnviando(true);
    setError('');
    try {
      const res = await fetch('/api/auth/demo', { method: 'POST', credentials: 'include' });
      if (!res.ok) {
        setError(mensajeDeError(res.status));
        return;
      }
      navigate('/app', { replace: true });
    } catch {
      setError(mensajeDeError(0));
    } finally {
      setEnviando(false);
    }
  }

  const esLogin = modo === 'login';

  return (
    <PageLayout>
      <div className="auth">
        <PageHeader
          title={esLogin ? 'Entrar' : 'Crear cuenta'}
          lead={esLogin ? 'Escribe tu teléfono y tu PIN de 4 a 6 números.' : 'Tu negocio, tu teléfono y un PIN de 4 a 6 números.'}
        />

        <Surface>
          <form className="auth__form" onSubmit={enviar}>
            {!esLogin && (
              <>
                <div className="field">
                  <label htmlFor="negocio">Nombre del negocio</label>
                  <input
                    id="negocio"
                    name="organization"
                    autoComplete="organization"
                    value={nombreNegocio}
                    onChange={(e) => setNombreNegocio(e.target.value)}
                    required
                    minLength={2}
                    maxLength={80}
                    placeholder="Frutas y verduras Don José"
                  />
                </div>
                <div className="field">
                  <label htmlFor="contacto">Tu nombre</label>
                  <input
                    id="contacto"
                    name="name"
                    autoComplete="name"
                    value={nombreContacto}
                    onChange={(e) => setNombreContacto(e.target.value)}
                    required
                    minLength={2}
                    maxLength={80}
                    placeholder="José Ramírez"
                  />
                </div>
              </>
            )}

            <div className="field">
              <label htmlFor="telefono">Teléfono</label>
              <input
                id="telefono"
                name="tel"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                required
                placeholder="55 1234 5678"
                aria-describedby={error ? 'auth-error' : undefined}
              />
            </div>

            <div className="field">
              <label htmlFor="pin">PIN</label>
              <input
                id="pin"
                name="pin"
                className="pin"
                type="password"
                inputMode="numeric"
                autoComplete={esLogin ? 'current-password' : 'new-password'}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                required
                minLength={4}
                maxLength={6}
                placeholder="••••"
                aria-describedby={error ? 'auth-error' : undefined}
              />
            </div>

            {error && (
              <p className="auth__error" id="auth-error" role="alert">
                {error}
              </p>
            )}

            <Button type="submit" disabled={enviando}>
              {enviando ? 'Un momento…' : esLogin ? 'Entrar' : 'Crear cuenta'}
            </Button>
          </form>

          <p className="auth__cambio">
            {esLogin ? '¿Primera vez aquí? ' : '¿Ya tienes cuenta? '}
            <button
              type="button"
              className="auth__enlace"
              onClick={() => { setModo(esLogin ? 'registro' : 'login'); setError(''); }}
            >
              {esLogin ? 'Crear cuenta' : 'Entrar con mi PIN'}
            </button>
          </p>
        </Surface>

        <Surface>
          <p className="auth__demo-titulo">¿Eres del jurado? Entra a la cuenta demo.</p>
          <p className="auth__demo-texto">
            Es «Frutas y verduras Don José», con el día de ejemplo ya cargado y marcado como datos de ejemplo.
          </p>
          <Button variant="secondary" type="button" onClick={entrarConDemo} disabled={enviando}>
            Entrar con la cuenta demo
          </Button>
        </Surface>
      </div>
    </PageLayout>
  );
}
