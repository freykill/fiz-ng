import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfirmationService, MenuItem, MessageService } from 'primeng/api';
import { ButtonDirective } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { BehaviorSubject } from 'rxjs';
import { BusinessService } from '../../../../core/services/business.service';
import { TransactionEventsService } from '../../../../core/services/transaction-events.service';
import { FizDataPanel, FizEmptyState, FizPageHeader } from '../../../../shared/components';
import { BudgetModel } from '../../models/budget.model';
import { CategoriesModel } from '../../models/categories.mode';
import { BudgetForm } from './budget-form/budget-form';

@Component({
  selector: 'app-budgets',
  imports: [CommonModule, ButtonDirective, MenuModule, FizPageHeader, FizDataPanel, FizEmptyState, BudgetForm],
  templateUrl: './budgets.html',
})
export class BudgetsComponent implements OnInit {
  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/principal/dashboard' };
  breadcrumbItems: MenuItem[] = [{ label: 'Finanzas' }, { label: 'Presupuestos' }];

  private businessService = inject(BusinessService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private transactionEvents = inject(TransactionEventsService);
  private destroyRef = inject(DestroyRef);

  /** Primer día del mes seleccionado. A diferencia del dashboard, aquí sí se puede planear a futuro. */
  selectedMonth: Date = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  // null = cargando (skeleton), [] = sin presupuestos (empty state).
  budgets$ = new BehaviorSubject<BudgetModel[] | null>(null);
  expenseCategories: CategoriesModel[] = [];

  viewDialogForm = false;
  budgetSelected: BudgetModel | null = null;
  selectedBudget: BudgetModel | null = null;
  isLoading = false;

  /** Tarjetas fantasma para el esqueleto de carga. */
  skeletons = Array.from({ length: 4 });

  menuItems: MenuItem[] = [
    { label: 'Editar', icon: 'pi pi-pencil', command: () => this.edit() },
    { label: 'Eliminar', icon: 'pi pi-trash', command: () => this.confirmDelete() },
  ];

  ngOnInit(): void {
    this.loadCategories();
    this.loadBudgets();

    // El gasto real cambia cuando se registra un movimiento desde el registro rápido.
    this.transactionEvents.created$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.loadBudgets());
  }

  // ---------- Selector de período ----------

  get monthLabel(): string {
    const label = this.selectedMonth.toLocaleDateString('es', { month: 'long', year: 'numeric' });
    return label.charAt(0).toUpperCase() + label.slice(1);
  }

  get isCurrentMonth(): boolean {
    const now = new Date();
    return this.selectedMonth.getFullYear() === now.getFullYear() && this.selectedMonth.getMonth() === now.getMonth();
  }

  prevMonth() {
    this.selectedMonth = new Date(this.selectedMonth.getFullYear(), this.selectedMonth.getMonth() - 1, 1);
    this.loadBudgets();
  }

  nextMonth() {
    this.selectedMonth = new Date(this.selectedMonth.getFullYear(), this.selectedMonth.getMonth() + 1, 1);
    this.loadBudgets();
  }

  goToCurrentMonth() {
    if (this.isCurrentMonth) return;
    this.selectedMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    this.loadBudgets();
  }

  /** Mes seleccionado en el formato del backend (YYYY-MM). */
  private monthKey(): string {
    const year = this.selectedMonth.getFullYear();
    const month = String(this.selectedMonth.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }

  // ---------- Carga de datos ----------

  loadBudgets() {
    this.budgets$.next(null);
    this.businessService.getBudgets(this.monthKey()).subscribe({
      next: (resp) => this.budgets$.next(resp.data ?? []),
      error: (err) => {
        this.budgets$.next([]);
        this.messageService.add({
          severity: 'error',
          summary: 'Error al cargar presupuestos',
          detail: err.error?.message || err.message || 'Ocurrió un error al cargar los presupuestos',
        });
      },
    });
  }

  private loadCategories() {
    this.businessService.getCategories({ type: 'EXPENSE', limit: 100 }).subscribe({
      next: (resp) => (this.expenseCategories = resp.data?.items ?? []),
      error: () => (this.expenseCategories = []),
    });
  }

  /** Categorías de gasto que aún no tienen presupuesto en el mes seleccionado. */
  get availableCategories(): CategoriesModel[] {
    const budgeted = new Set((this.budgets$.value ?? []).map((b) => b.category.idCategory));
    return this.expenseCategories.filter((c) => !budgeted.has(c.idCategory!));
  }

  // ---------- Totales del mes ----------

  totalAmount(budgets: BudgetModel[]): number {
    return budgets.reduce((sum, b) => sum + b.amount, 0);
  }

  totalSpent(budgets: BudgetModel[]): number {
    return budgets.reduce((sum, b) => sum + b.spent, 0);
  }

  totalRemaining(budgets: BudgetModel[]): number {
    return this.totalAmount(budgets) - this.totalSpent(budgets);
  }

  // ---------- Presentación del medidor ----------

  barWidth(budget: BudgetModel): number {
    return Math.min(budget.percentage, 100);
  }

  barClass(budget: BudgetModel): string {
    if (budget.percentage >= 100) return 'bg-fiz-chart-expense';
    if (budget.percentage >= 80) return 'bg-amber-500 dark:bg-fiz-warning';
    return 'bg-fiz-chart-income';
  }

  // ---------- Acciones CRUD ----------

  newBudget() {
    this.budgetSelected = null;
    this.viewDialogForm = true;
  }

  private edit() {
    if (!this.selectedBudget) return;
    this.budgetSelected = this.selectedBudget;
    this.viewDialogForm = true;
  }

  accionesBudget(event: { key: string; value: { amount: number; idCategory: number | null } }) {
    if (event.key !== 'save') return;

    if (this.budgetSelected) {
      this.updateBudget(this.budgetSelected.idBudget, event.value.amount);
    } else if (event.value.idCategory != null) {
      this.createBudget(event.value.amount, event.value.idCategory);
    }
  }

  private createBudget(amount: number, idCategory: number) {
    this.isLoading = true;
    this.businessService.createBudget({ amount, idCategory, month: this.monthKey() }).subscribe({
      next: () => {
        this.isLoading = false;
        this.viewDialogForm = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Presupuesto creado',
          detail: 'El presupuesto se ha creado exitosamente',
        });
        this.loadBudgets();
      },
      error: (err) => {
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error al crear presupuesto',
          detail: err.error?.message || err.message || 'Ocurrió un error al crear el presupuesto',
        });
      },
    });
  }

  private updateBudget(idBudget: number, amount: number) {
    this.isLoading = true;
    this.businessService.updateBudget(idBudget, { amount }).subscribe({
      next: () => {
        this.isLoading = false;
        this.viewDialogForm = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Presupuesto actualizado',
          detail: 'El presupuesto se ha actualizado exitosamente',
        });
        this.loadBudgets();
      },
      error: (err) => {
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error al actualizar presupuesto',
          detail: err.error?.message || err.message || 'Ocurrió un error al actualizar el presupuesto',
        });
      },
    });
  }

  private confirmDelete() {
    if (!this.selectedBudget) return;
    const budget = this.selectedBudget;

    this.confirmationService.confirm({
      message: `¿Está seguro de que desea eliminar el presupuesto de "${budget.category.name}"?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: {
        label: 'Cancelar',
        severity: 'secondary',
        outlined: true,
      },
      acceptButtonProps: {
        label: 'Eliminar',
        severity: 'danger',
      },
      accept: () => this.deleteBudget(budget),
    });
  }

  private deleteBudget(budget: BudgetModel) {
    this.businessService.deleteBudget(budget.idBudget).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Presupuesto eliminado',
          detail: 'El presupuesto se ha eliminado exitosamente',
        });
        this.loadBudgets();
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error al eliminar presupuesto',
          detail: err.error?.message || err.message || 'Ocurrió un error al eliminar el presupuesto',
        });
      },
    });
  }
}
