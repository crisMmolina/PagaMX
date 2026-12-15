// Sesión del comerciante: una cookie firmada httpOnly (PMX-005). Los demás routers de la app
// (cobros, ventas) montan `sesion` en su propio Router y leen el comercio con el helper de abajo.
import cookieSession from 'cookie-session';
import { randomBytes } from 'node:crypto';
import type { Request } from 'express';

declare global {
  namespace CookieSessionInterfaces {
    interface CookieSessionObject {
      comercioId?: string;
    }
  }
}

// Sin SESSION_SECRET (tests, local) se usa uno aleatorio por proceso: nadie puede falsificar
// sesiones y no hay ningún secreto en el repo. En producción lo define el entorno.
const secreto = process.env.SESSION_SECRET ?? randomBytes(32).toString('hex');

/** Cookie httpOnly de 7 días; el JS del navegador no puede leerla. */
export const sesion = cookieSession({
  name: 'pagamx.sid',
  keys: [secreto],
  httpOnly: true,
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

/** El id del comercio con sesión abierta, si la hay. */
export function comercioDeLaSesion(req: Request): string | undefined {
  return req.session?.comercioId;
}
