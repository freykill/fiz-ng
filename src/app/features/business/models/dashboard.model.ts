export interface DashboardSummary {
  totalBalance: number;
  /** Balance desglosado por moneda; con más de una moneda `totalBalance` mezcla divisas. */
  totalBalanceByCurrency?: Record<string, number>;
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlyBalance: number;
  incomeChangePercent: number | null;
  expensesChangePercent: number | null;
  savingsPercent: number;
}

export interface CategoryExpense {
  idCategory: number;
  categoryName: string;
  color: string;
  total: number;
  percentage: number;
}

export interface RecentTransaction {
  idTransaction: number;
  type: string;
  amount: number;
  description: string;
  transactionDate: string;
  createdAt: string | null;
  idUser: number;
  idAccount: number;
  idCategory: number | null;
  category: {
    idCategory: number;
    name: string;
    type: string;
    color: string;
    createdAt: string;
    idUser: number;
  } | null;
}

export interface AccountSummary {
  idAccount: number;
  name: string;
  type: string;
  balance: number;
  currency?: string;
  createdAt: string | null;
  updatedAt: string;
  idUser: number;
}

export interface MonthlyEvolution {
  month: string;
  income: number;
  expense: number;
}
