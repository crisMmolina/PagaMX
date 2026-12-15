/// <reference types="vite/client" />
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import './index.css';
import { AppShell } from './lib/ui';
import Landing from './features/landing';
import Inicio from './features/inicio';
import Login from './features/auth';
import { CobrarPage, CobroQR } from './features/cobros';
import Pagado from './features/confirmacion';
import Ventas from './features/ventas';

/** Rutas: la landing es `/`; la app vive bajo `/app` dentro de AppShell, así que ninguna vista hace su propio encabezado. */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/app/login" element={<Login />} />
        <Route path="/app" element={<AppShell><Inicio /></AppShell>} />
        <Route path="/app/cobrar" element={<AppShell><CobrarPage /></AppShell>} />
        <Route path="/app/cobro/:id" element={<AppShell><CobroQR /></AppShell>} />
        <Route path="/app/pagado/:id" element={<AppShell><Pagado /></AppShell>} />
        <Route path="/app/ventas" element={<AppShell><Ventas /></AppShell>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
