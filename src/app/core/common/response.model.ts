export interface ResponseGeneric<T> {
  success: boolean;
  message: string;
  data?: T;
}

/** Metadatos de paginación devueltos por los listados del backend. */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Payload paginado: `data: { items, pagination }`. */
export interface Paginated<T> {
  items: T[];
  pagination: PaginationMeta;
}

/** Query params comunes a todos los listados (`limit` máx. 100). */
export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  search?: string;
}

/** Paginado vacío reutilizable para fallbacks (p.ej. en catchError). */
export function emptyPaginated<T>(): Paginated<T> {
  return { items: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } };
}
