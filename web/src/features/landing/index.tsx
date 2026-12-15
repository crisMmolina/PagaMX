import { Link } from 'react-router-dom';
import { ButtonLink } from '../../lib/ui';
import './landing.css';

/** Las tres pantallas reales del flujo, capturadas desde el design lock (web/public/design-lock/screens/). */
const PASOS = [
  {
    n: '1',
    titulo: 'Escribe el monto.',
    texto: 'Un teclado grande, sin menús. El QR de CoDi se genera al instante y el monto queda a la vista.',
    img: '/design-lock/screens/cobro-qr-1280.png',
    alt: 'Pantalla «QR de cobro» de PagaMX: $85.00, chip Pendiente, la ruta del tianguis y el QR de CoDi.',
    clase: 'paso--qr',
  },
  {
    n: '2',
    titulo: 'Tu cliente paga desde su banco.',
    texto: 'Escanea el QR con la app de su banco. No instala otra app ni necesita traer efectivo.',
    img: '/landing/qr-zoom-1280.png',
    alt: 'Acercamiento al QR de CoDi del cobro de $85.00.',
    clase: 'paso--scan',
  },
  {
    n: '3',
    titulo: 'Escucha que sí te pagaron.',
    texto: 'La voz suena solo cuando el webhook firmado de pey confirma el pago. Una captura de pantalla no basta.',
    img: '/landing/pago-wow-1280.png',
    alt: 'Pantalla «¡Pago recibido!»: $85.00, chip Pagado y la frase «Has recibido un pago de 85 pesos. La operación fue exitosa».',
    clase: 'paso--pago',
  },
];

const PERSONAS = [
  {
    nombre: 'Don José',
    oficio: 'vende frutas y verduras en el tianguis.',
    necesidad: 'Cobrar sin terminal y saber, sin leer, que le pagaron.',
  },
  {
    nombre: 'Don Pepe',
    oficio: 'tiene una taquería y cierra el día con dos cajas.',
    necesidad: 'Ver en un solo lugar cuánto entró en efectivo y cuánto por CoDi.',
  },
  {
    nombre: 'La primera vez',
    oficio: 'de un adulto mayor o de un plomero que termina un servicio.',
    necesidad: 'Botones grandes, voz y cero jerga bancaria.',
  },
];

export default function Landing() {
  return (
    <div className="landing">
      <header className="landing__top">
        <Link to="/" className="landing__brand">PagaMX</Link>
        <nav className="landing__nav" aria-label="Secciones">
          <a href="#como">Cómo funciona</a>
          <a href="#quien">Para quién</a>
          <Link to="/app/login" className="landing__nav-cta">Probar la demo</Link>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero__inner">
            <div className="hero__copy">
              <h1>Cobra con QR y <span className="hero__verb">escucha</span> cuando te pagaron.</h1>
              <p className="hero__lead">
                Para comerciantes de tianguis y tienditas. Tu cliente paga con CoDi desde su banco
                y tu celular te dice, con voz, que el pago ya se verificó.
              </p>
              <div className="hero__actions">
                <ButtonLink to="/app/login">Probar la demo</ButtonLink>
                <a className="hero__secondary" href="#como">Ver cómo funciona</a>
              </div>
              <p className="hero__demo">Cobro de ejemplo: $85.00 · datos de ejemplo</p>
            </div>

            <div className="hero__stage">
              <div className="stage">
                <svg className="stage__map" viewBox="0 0 620 560" aria-hidden="true">
                  <path className="stage__street" d="M -20 140 H 640 M -20 420 H 640 M 130 -20 V 580 M 470 -20 V 580" />
                  <circle className="stage__node" cx="330" cy="216" r="5" />
                  <path className="stage__route" d="M 330 216 V 250 Q 330 266 346 266 H 414 Q 430 266 430 282 V 301" />
                  <circle className="stage__node" cx="430" cy="301" r="5" />
                  <text className="stage__label" x="350" y="258">pago CoDi</text>
                  <circle className="stage__dot" cx="330" cy="216" r="7">
                    <animateMotion dur="1.2s" begin="0.2s" fill="freeze" path="M 0 0 V 34 Q 0 50 16 50 H 68 Q 84 50 84 66 V 85" />
                  </circle>
                </svg>

                <figure className="stage__screen stage__screen--qr">
                  <img src="/design-lock/screens/cobro-qr-1280.png" alt="Pantalla de cobro de PagaMX con el monto, el QR de CoDi y la ruta del tianguis." />
                </figure>

                <figure className="stage__screen stage__screen--pago">
                  <picture>
                    <source media="(max-width: 700px)" srcSet="/landing/pago-390.png" />
                    <img src="/landing/pago-wow-1280.png" alt="Pantalla «¡Pago recibido!»: $85.00, chip Pagado y la frase «Has recibido un pago de 85 pesos. La operación fue exitosa»." />
                  </picture>
                  <figcaption>Confirmado por el webhook firmado de pey</figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>

        <section className="pain" aria-labelledby="pain-title">
          <div className="pain__inner">
            <p className="pain__number">85.2 <span>%</span></p>
            <div>
              <h2 id="pain-title">de las personas adultas en México paga en efectivo sus compras de hasta $500.</h2>
              <p className="pain__source">
                Fuente: ENIF 2024, INEGI.{' '}
                <a href="https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/enif/ENIF2024_CP.pdf" target="_blank" rel="noreferrer">
                  Consultar el boletín
                </a>
              </p>
            </div>
          </div>
        </section>

        <section id="como" className="steps" aria-labelledby="steps-title">
          <div className="steps__inner">
            <h2 id="steps-title">Tres pasos, sin terminal.</h2>
            <div className="steps__list">
              {PASOS.map(p => (
                <article key={p.n} className={`paso ${p.clase}`}>
                  <div className="paso__copy">
                    <p className="paso__n">{p.n}</p>
                    <h3>{p.titulo}</h3>
                    <p>{p.texto}</p>
                  </div>
                  <figure className="paso__media">
                    <img src={p.img} alt={p.alt} loading="lazy" />
                  </figure>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="proof" aria-labelledby="proof-title">
          <div className="proof__inner">
            <div className="proof__copy">
              <h2 id="proof-title">El caso de Don José.</h2>
              <p>
                En su puesto de frutas cobra $85.00. El teléfono dice la frase completa y él no tiene
                que leer un comprobante ni confiar en una captura de pantalla.
              </p>
              <p className="proof__label">Datos de ejemplo</p>
            </div>
            <blockquote className="proof__quote">
              <p>«Has recibido un pago de 85 pesos. La operación fue exitosa.»</p>
              <footer>La voz de PagaMX, después del webhook firmado</footer>
            </blockquote>
          </div>
        </section>

        <section id="quien" className="who" aria-labelledby="who-title">
          <div className="who__inner">
            <h2 id="who-title">Para quien cobra todos los días.</h2>
            <dl className="who__list">
              {PERSONAS.map(p => (
                <div key={p.nombre} className="who__item">
                  <dt>{p.nombre}</dt>
                  <dd>
                    <p className="who__oficio">{p.oficio}</p>
                    <p className="who__need">{p.necesidad}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="ask" aria-labelledby="ask-title">
          <div className="ask__inner">
            <h2 id="ask-title">Pruébalo como Don José.</h2>
            <p>La demo abre con la cuenta de ejemplo y un cobro de $85.00.</p>
            <div className="ask__actions">
              <ButtonLink to="/app/login">Probar la demo</ButtonLink>
              <a className="ask__secondary" href="https://github.com/crisMmolina/PagaMX" target="_blank" rel="noreferrer">
                Ver el código
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing__foot">
        <div className="landing__foot-inner">
          <p>PagaMX · Hackatón México 2026.</p>
          <p>
            Usa CoDi con el API de pey. No es un producto de Pey, CoDi ni Banco de México.
          </p>
          <p>
            Cifra: ENIF 2024, INEGI. Construido con React, Vite y Express (licencias MIT); kit de
            desarrollo UPIIXIA Agentic Kit.
          </p>
        </div>
      </footer>
    </div>
  );
}
