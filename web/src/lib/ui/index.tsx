import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import './ui.css';

type BtnProps = { size?: 'sm' | 'md'; variant?: 'primary' | 'secondary' } & ButtonHTMLAttributes<HTMLButtonElement>;

/** Big button: md 52 px for the primary action, sm 40 px for secondary. */
export function Button({ size = 'md', variant = 'primary', className = '', ...rest }: BtnProps) {
  return <button className={`btn btn--${size} btn--${variant} ${className}`} {...rest} />;
}

/** Link styled as a button (same sizes). */
export function ButtonLink({ to, size = 'md', variant = 'primary', children }: { to: string; size?: 'sm' | 'md'; variant?: 'primary' | 'secondary'; children: ReactNode }) {
  return <Link to={to} className={`btn btn--${size} btn--${variant}`}>{children}</Link>;
}

export function Surface({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`surface ${className}`}>{children}</section>;
}

export type EstadoCobro = 'pendiente' | 'pagado' | 'rechazado' | 'expirado';
const ESTADO_TEXTO: Record<EstadoCobro, string> = { pendiente: 'Pendiente', pagado: 'Pagado', rechazado: 'Rechazado', expirado: 'Expirado' };

/** Status chip: Pendiente / Pagado / Rechazado / Expirado. */
export function StatusChip({ estado }: { estado: EstadoCobro }) {
  return <span className={`chip chip--${estado}`}>{ESTADO_TEXTO[estado]}</span>;
}

/** Amount card: the monto as the biggest thing on the screen. */
export function AmountCard({ label, amount }: { label: string; amount: string }) {
  return (
    <div className="amount">
      <p className="amount__label">{label}</p>
      <p className="amount__value">{amount}</p>
    </div>
  );
}

/** Numeric keypad, 3 columns. `onKey` receives "0"-"9", "." or "del". */
export function Keypad({ onKey }: { onKey: (key: string) => void }) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'];
  return (
    <div className="keypad" role="group" aria-label="Teclado numérico">
      {keys.map(k => (
        <button key={k} type="button" data-key={k} onClick={() => onKey(k)} aria-label={k === 'del' ? 'Borrar' : k}>
          {k === 'del' ? 'Borrar' : k}
        </button>
      ))}
    </div>
  );
}

const VIEWS = [
  { to: '/app', label: 'Inicio' },
  { to: '/app/cobrar', label: 'Cobrar' },
  { to: '/app/ventas', label: 'Mis ventas' },
];

/** Nav: brand, a segmented view switch (desktop) and a bottom bar (390 wide). */
export function NavBar() {
  return (
    <>
      <header className="nav-bar">
        <Link to="/app" className="nav-bar__brand">PagaMX</Link>
        <nav className="nav-bar__views" aria-label="Vistas">
          {VIEWS.map(v => <NavLink key={v.to} to={v.to} end={v.to === '/app'}>{v.label}</NavLink>)}
        </nav>
      </header>
      <nav className="nav-bar nav-bar--bottom" aria-label="Vistas móvil">
        {VIEWS.map(v => <NavLink key={v.to} to={v.to} end={v.to === '/app'}>{v.label}</NavLink>)}
      </nav>
    </>
  );
}

/** The shell: every feature renders inside it (App.tsx), so no view builds its own header or nav. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <NavBar />
      <main className="app-shell__main">{children}</main>
    </div>
  );
}

export function PageHeader({ title, lead }: { title: string; lead?: string }) {
  return (
    <header className="page-header">
      <h1>{title}</h1>
      {lead ? <p>{lead}</p> : null}
    </header>
  );
}

/** One layout per recipe; this is the flow/detail/list single column. */
export function PageLayout({ children }: { children: ReactNode }) {
  return <div className="page-layout">{children}</div>;
}
