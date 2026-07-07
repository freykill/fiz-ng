import { PaginationQuery } from '../../../core/common/response.model';

export interface AccountModel {
  idAccount?: number;
  name: string;
  type: string;
  balance: number;
  /** Código ISO 4217 (USD, EUR, COP…). Default del backend: USD. */
  currency?: string;

  createdAt?: string;
  updatedAt?: string;
  idUser?: number;
}

const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  BANK: 'Banco',
  CASH: 'Efectivo',
  CARD: 'Tarjeta',
};

/** Label legible en español para el tipo de cuenta (BANK/CASH/CARD). */
export function accountTypeLabel(type: string): string {
  return ACCOUNT_TYPE_LABELS[type] ?? type;
}

/** Filtros soportados por `GET /accounts`. */
export interface AccountQuery extends PaginationQuery {
  type?: string;
}
