import { PaginationQuery } from '../../../core/common/response.model';

export interface TransactionModel {
  idTransaction?: number;
  type: string;
  amount: number;
  description: string;
  transactionDate: string;
  createdAt?: string;
  idUser?: number;
  idAccount: number;
  idCategory: number | null;
}

/** Filtros soportados por `GET /transactions`. `idCategory: 'null'` lista las sin categoría. */
export interface TransactionQuery extends PaginationQuery {
  type?: string;
  idAccount?: number;
  idCategory?: number | 'null';
  startDate?: string;
  endDate?: string;
}
