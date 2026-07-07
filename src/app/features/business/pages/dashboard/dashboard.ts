import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { BusinessService } from '../../../../core/services/business.service';
import {
  AccountSummary,
  CategoryExpense,
  DashboardSummary,
  MonthlyEvolution,
  RecentTransaction,
} from '../../models/dashboard.model';
import { MenuItem, MessageService } from 'primeng/api';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';
import { FizAccountIcon, FizPageHeader } from '../../../../shared/components';
import { accountTypeLabel } from '../../models/account.model';
import { TransactionEventsService } from '../../../../core/services/transaction-events.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

/** Fila de la evolución mensual con alturas ya normalizadas para el gráfico de barras CSS. */
interface MonthlyEvolutionView {
  label: string;
  income: number;
  expense: number;
  incomeHeight: number;
  expenseHeight: number;
}

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, FizPageHeader, FizAccountIcon, ButtonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/principal/dashboard' };
  breadcrumbItems: MenuItem[] = [{ label: 'Finanzas' }, { label: 'Dashboard' }];

  businessService = inject(BusinessService);
  messageService = inject(MessageService);
  routerService = inject(Router);
  private transactionEvents = inject(TransactionEventsService);
  private destroyRef = inject(DestroyRef);

  /** Primer día del mes seleccionado (controla el período de todo el dashboard). */
  selectedMonth: Date = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  // null = cargando (skeleton), [] = sin datos (empty state).
  dashboardSummary$ = new BehaviorSubject<DashboardSummary | null>(null);
  accountsSummary$ = new BehaviorSubject<AccountSummary[] | null>(null);
  recentTransactions$ = new BehaviorSubject<RecentTransaction[] | null>(null);
  expenseByCategory$ = new BehaviorSubject<CategoryExpense[] | null>(null);
  incomeByCategory$ = new BehaviorSubject<CategoryExpense[] | null>(null);
  monthlyEvolution$ = new BehaviorSubject<MonthlyEvolutionView[] | null>(null);

  /** Onboarding: true cuando ya cargaron las cuentas y el usuario no tiene ninguna. */
  accountsLoaded = false;
  showOnboarding = false;

  accountTypeLabel = accountTypeLabel;

  ngOnInit(): void {
    this.loadDashboardData();

    // Refresca el dashboard cuando se registra un movimiento desde el registro rápido.
    this.transactionEvents.created$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.loadDashboardData());
  }

  // ---------- Selector de período ----------

  get monthLabel(): string {
    const label = this.selectedMonth.toLocaleDateString('es', { month: 'long', year: 'numeric' });
    return label.charAt(0).toUpperCase() + label.slice(1);
  }

  /** No se puede avanzar más allá del mes actual. */
  get canGoNext(): boolean {
    const now = new Date();
    return (
      this.selectedMonth.getFullYear() < now.getFullYear() ||
      (this.selectedMonth.getFullYear() === now.getFullYear() && this.selectedMonth.getMonth() < now.getMonth())
    );
  }

  get isCurrentMonth(): boolean {
    const now = new Date();
    return this.selectedMonth.getFullYear() === now.getFullYear() && this.selectedMonth.getMonth() === now.getMonth();
  }

  prevMonth() {
    this.selectedMonth = new Date(this.selectedMonth.getFullYear(), this.selectedMonth.getMonth() - 1, 1);
    this.loadDashboardData();
  }

  nextMonth() {
    if (!this.canGoNext) return;
    this.selectedMonth = new Date(this.selectedMonth.getFullYear(), this.selectedMonth.getMonth() + 1, 1);
    this.loadDashboardData();
  }

  goToCurrentMonth() {
    if (this.isCurrentMonth) return;
    this.selectedMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    this.loadDashboardData();
  }

  private fmt(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private monthRange(): { startDate: string; endDate: string } {
    const start = new Date(this.selectedMonth.getFullYear(), this.selectedMonth.getMonth(), 1);
    const end = new Date(this.selectedMonth.getFullYear(), this.selectedMonth.getMonth() + 1, 0);
    return { startDate: this.fmt(start), endDate: this.fmt(end) };
  }

  // ---------- Carga de datos ----------

  loadDashboardData() {
    const { startDate, endDate } = this.monthRange();

    this.businessService.getDashboardSummary(startDate, endDate).subscribe({
      next: (resp) => {
        if (resp.data) {
          this.dashboardSummary$.next(resp.data);
        }
      },
      error: (err) => {
        console.error('Error loading dashboard summary:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el resumen' });
      },
    });

    this.accountsSummary$.next(null);
    this.businessService.getAccountsSummary().subscribe({
      next: (resp) => {
        this.accountsSummary$.next(resp.data ?? []);
        this.accountsLoaded = true;
        this.showOnboarding = (resp.data?.length ?? 0) === 0;
      },
      error: (err) => {
        console.error('Error loading accounts summary:', err);
        this.accountsSummary$.next([]);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar las cuentas' });
      },
    });

    this.recentTransactions$.next(null);
    this.businessService.getRecentTransactions().subscribe({
      next: (resp) => this.recentTransactions$.next(resp.data ?? []),
      error: (err) => {
        console.error('Error loading recent transactions:', err);
        this.recentTransactions$.next([]);
      },
    });

    this.expenseByCategory$.next(null);
    this.businessService.getExpensesByCategory(startDate, endDate).subscribe({
      next: (resp) => this.expenseByCategory$.next(resp.data ?? []),
      error: (err) => {
        console.error('Error loading expenses by category:', err);
        this.expenseByCategory$.next([]);
      },
    });

    this.incomeByCategory$.next(null);
    this.businessService.getIncomeByCategory(startDate, endDate).subscribe({
      next: (resp) => this.incomeByCategory$.next(resp.data ?? []),
      error: (err) => {
        console.error('Error loading income by category:', err);
        this.incomeByCategory$.next([]);
      },
    });

    this.loadMonthlyEvolution();
  }

  // ---------- Helpers de presentación ----------

  /** Desglose por moneda como lista ordenada (para el tile de balance total). */
  currencyEntries(summary: DashboardSummary): { currency: string; total: number }[] {
    const byCurrency = summary.totalBalanceByCurrency;
    if (!byCurrency) return [];
    return Object.entries(byCurrency)
      .map(([currency, total]) => ({ currency, total }))
      .sort((a, b) => a.currency.localeCompare(b.currency));
  }

  /**
   * Clases del chip de variación vs mes anterior. Para gastos subir es malo,
   * por eso `increaseIsGood` invierte la semántica.
   */
  deltaChipClass(percent: number | null, increaseIsGood: boolean): string {
    if (percent === null || percent === 0) {
      return 'bg-gray-100 text-gray-500 dark:bg-fiz-elevated dark:text-fiz-text-3';
    }
    const isGood = increaseIsGood ? percent > 0 : percent < 0;
    return isGood
      ? 'bg-emerald-50 text-emerald-700 dark:bg-fiz-success/15 dark:text-fiz-success'
      : 'bg-rose-50 text-rose-700 dark:bg-fiz-error/15 dark:text-fiz-error';
  }

  deltaIcon(percent: number | null): string {
    if (percent === null || percent === 0) return 'pi pi-minus';
    return percent > 0 ? 'pi pi-arrow-up-right' : 'pi pi-arrow-down-left';
  }

  txIcon(type: string): string {
    if (type === 'INCOME') return 'pi pi-arrow-up-right';
    if (type === 'TRANSFER') return 'pi pi-arrow-right-arrow-left';
    return 'pi pi-arrow-down-left';
  }

  txIconClass(type: string): string {
    if (type === 'INCOME') return 'bg-emerald-100 text-emerald-600 dark:bg-fiz-success/15 dark:text-fiz-success';
    if (type === 'TRANSFER') return 'bg-sky-100 text-sky-600 dark:bg-fiz-info/15 dark:text-fiz-info';
    return 'bg-rose-100 text-rose-600 dark:bg-fiz-error/15 dark:text-fiz-error';
  }

  txAmountClass(type: string): string {
    if (type === 'INCOME') return 'text-emerald-600 dark:text-fiz-success';
    if (type === 'TRANSFER') return 'text-gray-700 dark:text-fiz-text-2';
    return 'text-rose-600 dark:text-fiz-error';
  }

  txDescription(tx: RecentTransaction): string {
    if (tx.description) return tx.description;
    if (tx.type === 'TRANSFER') return 'Transferencia';
    return tx.category?.name || 'Movimiento';
  }

  private loadMonthlyEvolution() {
    // Ventana de 6 meses terminando en el mes seleccionado.
    const start = new Date(this.selectedMonth.getFullYear(), this.selectedMonth.getMonth() - 5, 1);
    const end = new Date(this.selectedMonth.getFullYear(), this.selectedMonth.getMonth() + 1, 0);

    this.monthlyEvolution$.next(null);
    this.businessService.getMonthlyEvolution(this.fmt(start), this.fmt(end)).subscribe({
      next: (resp) => this.monthlyEvolution$.next(this.toEvolutionView(resp.data ?? [])),
      error: (err) => {
        console.error('Error loading monthly evolution:', err);
        this.monthlyEvolution$.next([]);
      },
    });
  }

  private toEvolutionView(data: MonthlyEvolution[]): MonthlyEvolutionView[] {
    const max = Math.max(1, ...data.map((d) => Math.max(d.income, d.expense)));
    return data.map((d) => ({
      label: this.shortMonthLabel(d.month),
      income: d.income,
      expense: d.expense,
      incomeHeight: Math.round((d.income / max) * 100),
      expenseHeight: Math.round((d.expense / max) * 100),
    }));
  }

  /** Acepta 'YYYY-MM' o 'YYYY-MM-DD' y devuelve un label corto tipo 'jun'. */
  private shortMonthLabel(month: string): string {
    const parts = month.split('-');
    const year = Number(parts[0]);
    const monthIndex = Number(parts[1]) - 1;
    const date = new Date(year, monthIndex, 1);
    return date.toLocaleDateString('es', { month: 'short' }).replace('.', '');
  }

  // ---------- Navegación accionable ----------

  goTo(route: string) {
    this.routerService.navigate([route]);
  }

  goToTransactions(type?: 'INCOME' | 'EXPENSE') {
    this.routerService.navigate(['/principal/transactions'], {
      queryParams: type ? { type } : {},
    });
  }
}
