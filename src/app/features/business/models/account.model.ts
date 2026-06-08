import { PaginationQuery } from '../../../core/common/response.model';

export interface AccountModel {
  idAccount?: number;
  name: string;
  type: string;
  balance: number;

  createdAt?: string;
  updatedAt?: string;
  idUser?: number;
}

/** Filtros soportados por `GET /accounts`. */
export interface AccountQuery extends PaginationQuery {
  type?: string;
}
