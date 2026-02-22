import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from '../../features/auth/models/auth.model';
import { Observable } from 'rxjs';
import { CategoriesModel } from '../../features/business/models/categories.mode';
import { ResponseGeneric } from '../common/response.model';
import { AccountModel } from '../../features/business/models/account.model';

import { TransactionModel } from '../../features/business/models/transactions.model';
import { AccountSummary, CategoryExpense, DashboardSummary, MonthlyEvolution, RecentTransaction } from '../../features/business/models/dashboard.model';

@Injectable({
  providedIn: 'root',
})
export class BusinessService {
  private readonly baseUrl = environment.apiBaseUrl;
  private http = inject(HttpClient);

  // Categorías
  createCategory(payload: any): Observable<ResponseGeneric<CategoriesModel>> {
    return this.http.post<ResponseGeneric<CategoriesModel>>(`${this.baseUrl}/categories/`, payload);
  }

  getCategories(type?: string): Observable<ResponseGeneric<CategoriesModel[]>> {
    let params = new HttpParams();
    if (type) {
      params = params.set('type', type);
    }
    return this.http.get<ResponseGeneric<CategoriesModel[]>>(`${this.baseUrl}/categories/`, { params });
  }

  getCategoryById(id: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/categories/${id}`);
  }

  updateCategory(id: number, payload: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/categories/${id}`, payload);
  }

  deleteCategory(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/categories/${id}`);
  }

  // ACCOUNTS

  createAccount(payload: AccountModel): Observable<ResponseGeneric<AccountModel>> {
    return this.http.post<ResponseGeneric<AccountModel>>(`${this.baseUrl}/accounts/`, payload);
  }

  getAccountsByUser(): Observable<ResponseGeneric<AccountModel[]>> {
    return this.http.get<ResponseGeneric<AccountModel[]>>(`${this.baseUrl}/accounts/`);
  }

  getAccountById(id: string): Observable<ResponseGeneric<AccountModel>> {
    return this.http.get<ResponseGeneric<AccountModel>>(`${this.baseUrl}/accounts/${id}`);
  }

  updateAccount(id: number, payload: AccountModel): Observable<ResponseGeneric<AccountModel>> {
    return this.http.put<ResponseGeneric<AccountModel>>(`${this.baseUrl}/accounts/${id}`, payload);
  }

  deleteAccount(id: number): Observable<ResponseGeneric<AccountModel>> {
    return this.http.delete<ResponseGeneric<AccountModel>>(`${this.baseUrl}/accounts/${id}`);
  }

  // TRANSACTIONS

  createTransaction(payload: TransactionModel): Observable<ResponseGeneric<TransactionModel>> {
    return this.http.post<ResponseGeneric<TransactionModel>>(`${this.baseUrl}/transactions/`, payload);
  }

  getTransactionsByUser(type: string): Observable<ResponseGeneric<TransactionModel[]>> {
    let params = new HttpParams();
    if (type && type !== 'ALL') {
      params = params.set('type', type);
    }
    return this.http.get<ResponseGeneric<TransactionModel[]>>(`${this.baseUrl}/transactions/`, { params });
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
    return this.http.get<ResponseGeneric<CategoryExpense[]>>(`${this.baseUrl}/dashboard/expenses-by-category`, { params });
  }

  getIncomeByCategory(startDate?: string, endDate?: string): Observable<ResponseGeneric<CategoryExpense[]>> {
    let params = new HttpParams();
    if (startDate) {
      params = params.set('startDate', startDate);
    }
    if (endDate) {
      params = params.set('endDate', endDate);
    }
    return this.http.get<ResponseGeneric<CategoryExpense[]>>(`${this.baseUrl}/dashboard/income-by-category`, { params });
  }

  getRecentTransactions(limit: number = 4): Observable<ResponseGeneric<RecentTransaction[]>> {
    const params = new HttpParams().set('limit', limit.toString());
    return this.http.get<ResponseGeneric<RecentTransaction[]>>(`${this.baseUrl}/dashboard/recent-transactions`, { params });
  }

  getAccountsSummary(): Observable<ResponseGeneric<AccountSummary[]>> {
    return this.http.get<ResponseGeneric<AccountSummary[]>>(`${this.baseUrl}/dashboard/accounts`);
  }

  getMonthlyEvolution(startDate: string, endDate: string): Observable<ResponseGeneric<MonthlyEvolution[]>> {
    const params = new HttpParams().set('startDate', startDate).set('endDate', endDate);
    return this.http.get<ResponseGeneric<MonthlyEvolution[]>>(`${this.baseUrl}/dashboard/monthly-evolution`, { params });
  }

}
