// Repo de la app real: PgRepo sobre el pool de DATABASE_URL. Perezoso a propósito, para que
// importar el router no abra conexiones (los tests inyectan FakeRepo y nunca pasan por aquí).
import { Pool } from 'pg';
import type { Repo } from '../../contract/ports.js';
import { PgRepo } from '../../db/pg-repo.js';

let compartido: Repo | null = null;

export function repoPorDefecto(): Repo {
  if (compartido) return compartido;
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL no está definida: no puedo abrir la base de datos');
  }
  compartido = new PgRepo(new Pool({ connectionString: process.env.DATABASE_URL }));
  return compartido;
}
