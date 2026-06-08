import { PaginationQuery } from '../../../core/common/response.model';

export interface CategoriesModel {
  idCategory?: number;
  name: string;
  type: string;
  color: string;
  createdAt?: Date;
  idUser?: number;
}

/** Filtros soportados por `GET /categories`. */
export interface CategoryQuery extends PaginationQuery {
  type?: string;
}
