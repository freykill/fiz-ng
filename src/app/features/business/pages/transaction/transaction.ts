import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MenuItem } from 'primeng/api';
import { ButtonDirective } from 'primeng/button';
import { IconField } from "primeng/iconfield";
import { InputIcon } from "primeng/inputicon";
import { SelectButton, SelectButtonModule } from "primeng/selectbutton";
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { TooltipModule } from 'primeng/tooltip';
import { InputText } from 'primeng/inputtext';
import { BlockUIModule } from 'primeng/blockui';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { TableModule } from 'primeng/table';
import { TransactionForm } from "./transaction-form/transaction-form";
import { TransactionModel } from '../../models/transactions.model';
import { BusinessService } from '../../../../core/services/business.service';
import { CategoriesModel } from '../../models/categories.mode';
import { MessageService } from 'primeng/api';
import { AccountModel } from '../../models/account.model';
import { BehaviorSubject, catchError, combineLatest, map, Observable, of, switchMap, take, tap } from 'rxjs';
import { ExportService } from '../../../../core/services/export.service';
import { TransactionList } from "./transaction-list/transaction-list";
import { FizDataPanel, FizPageHeader } from '../../../../shared/components';
import { emptyPaginated } from '../../../../core/common/response.model';
import { TransactionEventsService } from '../../../../core/services/transaction-events.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-transaction',
  imports: [
    SelectButtonModule,
    CommonModule,
    FormsModule,
    ButtonDirective,
    TooltipModule,
    InputText,
    BlockUIModule,
    ProgressSpinnerModule,
    IconField,
    InputIcon,
    SelectButton,
    SelectModule,
    DatePickerModule,
    TableModule,
    TransactionForm,
    TransactionList,
    FizPageHeader,
    FizDataPanel,
],
  templateUrl: './transaction.html',
  styleUrl: './transaction.css',
})
export class Transaction implements OnInit {
  businessService = inject(BusinessService);
  messageService = inject(MessageService);
  private transactionEvents = inject(TransactionEventsService);
  private destroyRef = inject(DestroyRef);
  private route = inject(ActivatedRoute);
  private exportService = inject(ExportService);
  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/principal/dashboard' };
  breadcrumbItems: MenuItem[] = [{ label: 'Finanzas' }, { label: 'Transacciones' }];

  currentType: string = 'ALL';
  transactions$!: Observable<TransactionModel[]>;
  typeTransaction$: BehaviorSubject<string> = new BehaviorSubject<string>(this.currentType);
  searchTerm$: BehaviorSubject<string> = new BehaviorSubject<string>('');
  tiggerReload$ = new BehaviorSubject<void>(undefined);
  isLoading$ = new BehaviorSubject<boolean>(false);

  // Filtros avanzados (server-side: el backend ya los soporta en TransactionQuery).
  filterAccount: number | null = null;
  filterCategory: number | 'null' | null = null;
  filterDateRange: Date[] | null = null;
  filterAccount$ = new BehaviorSubject<number | null>(null);
  filterCategory$ = new BehaviorSubject<number | 'null' | null>(null);
  filterStartDate$ = new BehaviorSubject<Date | null>(null);
  filterEndDate$ = new BehaviorSubject<Date | null>(null);

  viewDialogForm: boolean = false;
  products: any[] = [];
  isLoading = false;
  transactionSelected: TransactionModel | null = null;

  categoriesOptiones: CategoriesModel[] = [];
  accountsOptiones: AccountModel[] = [];
  categoryFilterOptions: { idCategory: number | string; name: string; color: string }[] = [];

  accionesTransaction($event: { key: string; value: TransactionModel }) {
    if ($event.key === 'save') {
      if ($event.value && $event.value.idTransaction) {
        this.updateTransaction($event.value);
      } else {
        this.saveTransaction($event.value);
      }
    }
  }

  saveTransaction(transaction: TransactionModel) {
    this.isLoading = true;
    this.businessService.createTransaction(transaction).subscribe({
      next: (resp) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Transacción creada',
          detail: 'La transacción se ha creado exitosamente',
        });
        this.isLoading = false;

        this.viewDialogForm = false;
        this.tiggerReload$.next();
      },
      error: (err) => {
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error al crear transacción',
          detail: err.error.message || err.message || 'Ocurrió un error al crear la transacción',
        });
      },
    });
  }

  updateTransaction(transaction: TransactionModel) {
    this.isLoading = true;
    this.businessService.updateTransaction(transaction.idTransaction!, transaction).subscribe({
      next: (resp) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Transacción actualizada',
          detail: 'La transacción se ha actualizado exitosamente',
        });
        this.isLoading = false;

        this.viewDialogForm = false;
        this.tiggerReload$.next();
      },
      error: (err) => {
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error al actualizar transacción',
          detail: err.error.message || err.message || 'Ocurrió un error al actualizar la transacción',
        });
      },
    });
  }

  deleteTransaction(transaction: TransactionModel) {
    this.isLoading = true;
    this.isLoading$.next(true);
    this.businessService.deleteTransaction(transaction.idTransaction!).subscribe({
      next: (resp) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Transacción eliminada',
          detail: 'La transacción se ha eliminado exitosamente',
        });
        this.isLoading = false;

        this.viewDialogForm = false;
        this.isLoading$.next(false);
        this.tiggerReload$.next();
      },
      error: (err) => {
        this.isLoading = false;
        this.isLoading$.next(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Error al eliminar transacción',
          detail: err.error.message || err.message || 'Ocurrió un error al eliminar la transacción',
        });
      },
    });
  }

  ngOnInit(): void {
    // Filtro inicial por tipo si llega desde una tarjeta del dashboard (?type=INCOME|EXPENSE).
    const typeParam = this.route.snapshot.queryParamMap.get('type');
    if (typeParam === 'INCOME' || typeParam === 'EXPENSE') {
      this.currentType = typeParam;
      this.typeTransaction$.next(typeParam);
    }

    this.getCategories();
    this.getAccounts();
    this.loadData();

    // Recarga el listado cuando se registra un movimiento desde el registro rápido.
    this.transactionEvents.created$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.tiggerReload$.next());
  }

  accionesTransactionList($event: { key: string; value: TransactionModel }) {
    if ($event.key === 'edit') {
      this.transactionSelected = $event.value;
      this.viewDialogForm = true;
    } else if ($event.key === 'delete') {
      this.deleteTransaction($event.value);
    } else if ($event.key === 'create') {
      this.newTransaction();
    }
  }

  loadData() {
    const sourceTransacionts$ = combineLatest([
      this.tiggerReload$,
      this.typeTransaction$,
      this.filterAccount$,
      this.filterCategory$,
      this.filterStartDate$,
      this.filterEndDate$,
    ]).pipe(
      tap(() => this.isLoading$.next(true)),
      switchMap(([_, type, idAccount, idCategory, startDate, endDate]) =>
        this.businessService
          .getTransactionsByUser({
            type: type !== 'ALL' ? type : undefined,
            idAccount: idAccount ?? undefined,
            idCategory: idCategory ?? undefined,
            startDate: startDate ? this.fmtDate(startDate) : undefined,
            endDate: endDate ? this.fmtDate(endDate) : undefined,
            limit: 100,
          })
          .pipe(
            catchError((error) => {
              this.messageService.add({
                severity: 'error',
                summary: 'Error al cargar transacciones',
                detail: error.error.message || error.message || 'Ocurrió un error al cargar las transacciones',
              });
              return of({ data: emptyPaginated<TransactionModel>() }); // Paginado vacío para no romper la tabla
            }),
          ),
      ),
      map((res) => res.data?.items ?? []),
      tap(() => this.isLoading$.next(false)),
    );

    this.transactions$ = combineLatest([sourceTransacionts$, this.searchTerm$]).pipe(
      map(([transactions, searchTerm]) => {
        let filteredTransactions = transactions;
        if (searchTerm) {
          const termLower = searchTerm.toLowerCase();
          filteredTransactions = filteredTransactions.filter((t) => t.description.toLowerCase().includes(termLower));
        }
        return filteredTransactions;
      }),
    );
  }

  changeType() {
    this.typeTransaction$.next(this.currentType);
  }

  filter($event: Event) {
    this.searchTerm$.next(($event.target as HTMLInputElement).value);
  }

  // ---------- Filtros avanzados ----------

  onAccountChange() {
    this.filterAccount$.next(this.filterAccount);
  }

  onCategoryChange() {
    this.filterCategory$.next(this.filterCategory);
  }

  onDateRangeChange() {
    const start = this.filterDateRange?.[0] ?? null;
    const end = this.filterDateRange?.[1] ?? null;
    this.filterStartDate$.next(start);
    this.filterEndDate$.next(end);
  }

  clearFilters() {
    this.filterAccount = null;
    this.filterCategory = null;
    this.filterDateRange = null;
    this.filterAccount$.next(null);
    this.filterCategory$.next(null);
    this.filterStartDate$.next(null);
    this.filterEndDate$.next(null);
  }

  clearAccount() {
    this.filterAccount = null;
    this.filterAccount$.next(null);
  }

  clearCategory() {
    this.filterCategory = null;
    this.filterCategory$.next(null);
  }

  clearDateRange() {
    this.filterDateRange = null;
    this.filterStartDate$.next(null);
    this.filterEndDate$.next(null);
  }

  get hasActiveFilters(): boolean {
    return this.filterAccount != null || this.filterCategory != null || !!(this.filterDateRange && this.filterDateRange[0]);
  }

  get selectedAccountName(): string {
    return this.accountsOptiones.find((a) => a.idAccount === this.filterAccount)?.name ?? '';
  }

  get selectedCategoryName(): string {
    return this.categoryFilterOptions.find((c) => c.idCategory === this.filterCategory)?.name ?? '';
  }

  get dateRangeLabel(): string {
    const start = this.filterDateRange?.[0];
    const end = this.filterDateRange?.[1];
    if (!start) return '';
    const fmt = (d: Date) => d.toLocaleDateString('es', { day: '2-digit', month: 'short' });
    return end ? `${fmt(start)} – ${fmt(end)}` : fmt(start);
  }

  private fmtDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // ---------- Exportar ----------

  exportCsv() {
    this.transactions$.pipe(take(1)).subscribe((transactions) => {
      if (!transactions.length) {
        this.messageService.add({
          severity: 'info',
          summary: 'Nada que exportar',
          detail: 'No hay transacciones que coincidan con los filtros actuales.',
        });
        return;
      }

      const typeLabel = (type: string) =>
        type === 'INCOME' ? 'Ingreso' : type === 'EXPENSE' ? 'Gasto' : type;

      const accountName = (id: number) => this.accountsOptiones.find((a) => a.idAccount === id)?.name ?? '';
      const categoryName = (id: number | null) =>
        id == null ? 'Sin categoría' : (this.categoriesOptiones.find((c) => c.idCategory === id)?.name ?? '');

      const headers = ['Fecha', 'Descripción', 'Tipo', 'Categoría', 'Cuenta', 'Monto'];
      const rows = transactions.map((t) => [
        new Date(t.transactionDate).toLocaleDateString('es'),
        t.description,
        typeLabel(t.type),
        categoryName(t.idCategory),
        accountName(t.idAccount),
        (t.type === 'EXPENSE' ? -t.amount : t.amount).toFixed(2),
      ]);

      this.exportService.downloadCsv(`transacciones_${this.fmtDate(new Date())}`, headers, rows);

      this.messageService.add({
        severity: 'success',
        summary: 'Exportación lista',
        detail: `Se exportaron ${transactions.length} transacciones.`,
      });
    });
  }

  newTransaction() {
    this.viewDialogForm = true;
    this.transactionSelected = null;
  }

  stateOptions: any[] = [
    { label: '', value: 'ALL', icon: 'pi pi-list' },
    { label: '', value: 'INCOME', icon: 'pi pi-arrow-up-right' },
    { label: '', value: 'EXPENSE', icon: 'pi pi-arrow-down-left' },
    // { label: 'Trasferencias', value: 'TRANSFER', icon: 'pi pi-exchange' },
  ];

  getCategories() {
    this.businessService.getCategories({ limit: 100 }).subscribe({
      next: (res) => {
        this.categoriesOptiones = res.data?.items ?? [];
        this.categoryFilterOptions = [
          { idCategory: 'null', name: 'Sin categoría', color: '#9ca3af' },
          ...this.categoriesOptiones.map((c) => ({
            idCategory: c.idCategory as number,
            name: c.name,
            color: c.color,
          })),
        ];
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.message || 'Error al cargar las categorias',
        });
      },
    });
  }

  getAccounts() {
    this.businessService.getAccountsByUser({ limit: 100 }).subscribe({
      next: (res) => {
        this.accountsOptiones = res.data?.items ?? [];
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.message || 'Error al cargar las cuentas',
        });
      },
    });
  }
}
