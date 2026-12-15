// Violación de UNIQUE (webhook_id, transaction_id, client_uuid). PgRepo la mapea desde 23505.
export class DuplicateKeyError extends Error {
  readonly constraint: string;
  constructor(constraint: string) {
    super(`duplicate key: ${constraint}`);
    this.name = 'DuplicateKeyError';
    this.constraint = constraint;
  }
}
