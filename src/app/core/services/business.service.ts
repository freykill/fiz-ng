import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CategoriesModel, CategoryQuery } from '../../features/business/models/categories.mode';
import { Paginated, ResponseGeneric } from '../common/response.model';
import { AccountModel, AccountQuery } from '../../features/business/models/account.model';

import { TransactionModel, TransactionQuery } from '../../features/business/models/transactions.model';
import {
  AccountSummary,
  CategoryExpense,
  DashboardSummary,
  MonthlyEvolution,
  RecentTransaction,
} from '../../features/business/models/dashboard.model';
import { BudgetModel, CreateBudgetRequest, UpdateBudgetRequest } from '../../features/business/models/budget.model';

@Injectable({
  providedIn: 'root',
})
export class BusinessService {
  private readonly baseUrl = environment.apiBaseUrl;
  private http = inject(HttpClient);

  /** Construye HttpParams omitiendo valores undefined/null/'' (mantiene 'null' string para filtros). */
  private buildParams(query?: object): HttpParams {
    let params = new HttpParams();
    if (!query) return params;
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return params;
  }

  // Categorías
  createCategory(payload: any): Observable<ResponseGeneric<CategoriesModel>> {
    return this.http.post<ResponseGeneric<CategoriesModel>>(`${this.baseUrl}/categories/`, payload);
  }

  getCategories(query?: CategoryQuery): Observable<ResponseGeneric<Paginated<CategoriesModel>>> {
    return this.http.get<ResponseGeneric<Paginated<CategoriesModel>>>(`${this.baseUrl}/categories/`, {
      params: this.buildParams(query),
    });
  }

  getCategoryById(id: string): Observable<ResponseGeneric<CategoriesModel>> {
    return this.http.get<ResponseGeneric<CategoriesModel>>(`${this.baseUrl}/categories/${id}`);
  }

  updateCategory(id: number, payload: any): Observable<ResponseGeneric<CategoriesModel>> {
    return this.http.put<ResponseGeneric<CategoriesModel>>(`${this.baseUrl}/categories/${id}`, payload);
  }

  deleteCategory(id: number): Observable<ResponseGeneric<null>> {
    return this.http.delete<ResponseGeneric<null>>(`${this.baseUrl}/categories/${id}`);
  }

  // ACCOUNTS

  createAccount(payload: AccountModel): Observable<ResponseGeneric<AccountModel>> {
    return this.http.post<ResponseGeneric<AccountModel>>(`${this.baseUrl}/accounts/`, payload);
  }

  getAccountsByUser(query?: AccountQuery): Observable<ResponseGeneric<Paginated<AccountModel>>> {
    return this.http.get<ResponseGeneric<Paginated<AccountModel>>>(`${this.baseUrl}/accounts/`, {
      params: this.buildParams(query),
    });
  }

  getAccountById(id: string): Observable<ResponseGeneric<AccountModel>> {
    return this.http.get<ResponseGeneric<AccountModel>>(`${this.baseUrl}/accounts/${id}`);
  }

  updateAccount(id: number, payload: AccountModel): Observable<ResponseGeneric<AccountModel>> {
    return this.http.put<ResponseGeneric<AccountModel>>(`${this.baseUrl}/accounts/${id}`, payload);
  }

  deleteAccount(id: number): Observable<ResponseGeneric<null>> {
    return this.http.delete<ResponseGeneric<null>>(`${this.baseUrl}/accounts/${id}`);
  }

  // TRANSACTIONS

  createTransaction(payload: TransactionModel): Observable<ResponseGeneric<TransactionModel>> {
    return this.http.post<ResponseGeneric<TransactionModel>>(`${this.baseUrl}/transactions/`, payload);
  }

  getTransactionsByUser(query?: TransactionQuery): Observable<ResponseGeneric<Paginated<TransactionModel>>> {
    return this.http.get<ResponseGeneric<Paginated<TransactionModel>>>(`${this.baseUrl}/transactions/`, {
      params: this.buildParams(query),
    });
  }

  getTransactionById(id: number): Observable<ResponseGeneric<TransactionModel>> {
    return this.http.get<ResponseGeneric<TransactionModel>>(`${this.baseUrl}/transactions/${id}`);
  }

  updateTransaction(id: number, payload: TransactionModel): Observable<ResponseGeneric<TransactionModel>> {
    return this.http.put<ResponseGeneric<TransactionModel>>(`${this.baseUrl}/transactions/${id}`, payload);
  }

  deleteTransaction(id: number): Observable<ResponseGeneric<TransactionModel>> {
    return this.http.delete<ResponseGeneric<TransactionModel>>(`${this.baseUrl}/transactions/${id}`);
  }

  // BUDGETS

  /** Presupuestos del mes (YYYY-MM); sin `month` el backend usa el mes actual. */
  getBudgets(month?: string): Observable<ResponseGeneric<BudgetModel[]>> {
    let params = new HttpParams();
    if (month) {
      params = params.set('month', month);
    }
    return this.http.get<ResponseGeneric<BudgetModel[]>>(`${this.baseUrl}/budgets`, { params });
  }

  createBudget(payload: CreateBudgetRequest): Observable<ResponseGeneric<unknown>> {
    return this.http.post<ResponseGeneric<unknown>>(`${this.baseUrl}/budgets/`, payload);
  }

  updateBudget(id: number, payload: UpdateBudgetRequest): Observable<ResponseGeneric<unknown>> {
    return this.http.put<ResponseGeneric<unknown>>(`${this.baseUrl}/budgets/${id}`, payload);
  }

  deleteBudget(id: number): Observable<ResponseGeneric<null>> {
    return this.http.delete<ResponseGeneric<null>>(`${this.baseUrl}/budgets/${id}`);
  }

  // DASHBOARD

  getDashboardSummary(startDate?: string, endDate?: string): Observable<ResponseGeneric<DashboardSummary>> {
    let params = new HttpParams();
    if (startDate) {
      params = params.set('startDate', startDate);
    }
    if (endDate) {
      params = params.set('endDate', endDate);
    }

    return this.http.get<ResponseGeneric<DashboardSummary>>(`${this.baseUrl}/dashboard/summary`, { params });
  }

  getExpensesByCategory(startDate?: string, endDate?: string): Observable<ResponseGeneric<CategoryExpense[]>> {
    let params = new HttpParams();
    if (startDate) {
      params = params.set('startDate', startDate);
    }
    if (endDate) {
      params = params.set('endDate', endDate);
    }
    return this.http.get<ResponseGeneric<CategoryExpense[]>>(`${this.baseUrl}/dashboard/expenses-by-category`, {
      params,
    });
  }

  getIncomeByCategory(startDate?: string, endDate?: string): Observable<ResponseGeneric<CategoryExpense[]>> {
    let params = new HttpParams();
    if (startDate) {
      params = params.set('startDate', startDate);
    }
    if (endDate) {
      params = params.set('endDate', endDate);
    }
    return this.http.get<ResponseGeneric<CategoryExpense[]>>(`${this.baseUrl}/dashboard/income-by-category`, {
      params,
    });
  }

  getRecentTransactions(limit: number = 4): Observable<ResponseGeneric<RecentTransaction[]>> {
    const params = new HttpParams().set('limit', limit.toString());
    return this.http.get<ResponseGeneric<RecentTransaction[]>>(`${this.baseUrl}/dashboard/recent-transactions`, {
      params,
    });
  }

  getAccountsSummary(): Observable<ResponseGeneric<AccountSummary[]>> {
    return this.http.get<ResponseGeneric<AccountSummary[]>>(`${this.baseUrl}/dashboard/accounts`);
  }

  getMonthlyEvolution(startDate: string, endDate: string): Observable<ResponseGeneric<MonthlyEvolution[]>> {
    const params = new HttpParams().set('startDate', startDate).set('endDate', endDate);
    return this.http.get<ResponseGeneric<MonthlyEvolution[]>>(`${this.baseUrl}/dashboard/monthly-evolution`, {
      params,
    });
  }
}
