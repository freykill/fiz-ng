/**
 * Presupuesto mensual por categoría de gasto.
 * `GET /budgets` devuelve el gasto real del mes ya calculado (montos numéricos).
 */
export interface BudgetModel {
  idBudget: number;
  /** Formato YYYY-MM. */
  month: string;
  amount: number;
  spent: number;
  remaining: number;
  percentage: number;
  category: {
    idCategory: number;
    name: string;
    color: string | null;
  };
}

export interface CreateBudgetRequest {
  amount: number;
  /** Formato YYYY-MM. */
  month: string;
  idCategory: number;
}

export interface UpdateBudgetRequest {
  amount: number;
}
