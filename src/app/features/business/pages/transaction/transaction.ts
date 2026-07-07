import { CommonModule } from '@angular/common';
import { Component, DestroyRef, ElementRef, HostListener, inject, OnInit, ViewChild } from '@angular/core';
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
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { TransactionForm } from "./transaction-form/transaction-form";
import { TransactionModel, TransactionQuery } from '../../models/transactions.model';
import { BusinessService } from '../../../../core/services/business.service';
import { CategoriesModel } from '../../models/categories.mode';
import { MessageService } from 'primeng/api';
import { AccountModel } from '../../models/account.model';
import { BehaviorSubject, catchError, debounceTime, distinctUntilChanged, map, Observable, of, switchMap, take, tap } from 'rxjs';
import { ExportService } from '../../../../core/services/export.service';
import { TransactionList } from "./transaction-list/transaction-list";
import { FizDataPanel, FizPageHeader } from '../../../../shared/components';
import { emptyPaginated } from '../../../../core/common/response.model';
import { TransactionEventsService } from '../../../../core/services/transaction-events.service';
import { ActivatedRoute } from '@angular/router';

/** Estado completo de la consulta de transacciones (filtros + orden + paginación). */
interface TxState {
  reload: number;
  type: string;
  idAccount: number | null;
  idCategory: number | 'null' | null;
  startDate: Date | null;
  endDate: Date | null;
  search: string;
  page: number;
  rows: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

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

  @ViewChild('searchInput') searchInputRef?: ElementRef<HTMLInputElement>;

  currentType: string = 'ALL';
  transactions$!: Observable<TransactionModel[]>;
  isLoading$ = new BehaviorSubject<boolean>(true);

  // Estado único que alimenta los streams (server-side: el backend soporta filtros, orden y paginación).
  private state$ = new BehaviorSubject<TxState>(this.initialState());

  // Paginación controlada de la tabla.
  rows = 10;
  first = 0;
  totalRecords = 0;

  // Campos enlazados a los controles (ngModel) — se reflejan en el estado vía los handlers.
  filterAccount: number | null = null;
  filterCategory: number | 'null' | null = null;
  filterDateRange: Date[] | null = null;

  viewDialogForm: boolean = false;
  products: any[] = [];
  isLoading = false;
  transactionSelected: TransactionModel | null = null;

  categoriesOptiones: CategoriesModel[] = [];
  accountsOptiones: AccountModel[] = [];
  categoryFilterOptions: { idCategory: number | string; name: string; color: string }[] = [];

  private initialState(): TxState {
    return {
      reload: 0,
      type: 'ALL',
      idAccount: null,
      idCategory: null,
      startDate: null,
      endDate: null,
      search: '',
      page: 1,
      rows: 10,
      sortBy: undefined,
      sortOrder: undefined,
    };
  }

  /** Aplica un cambio parcial al estado; por defecto vuelve a la primera página. */
  private patch(partial: Partial<TxState>, opts: { resetPage?: boolean } = {}): void {
    const next: TxState = { ...this.state$.value, ...partial };
    if (opts.resetPage) {
      next.page = 1;
      this.first = 0;
    }
    this.state$.next(next);
  }

  private reloadTransactions(): void {
    this.patch({ reload: this.state$.value.reload + 1 }, { resetPage: true });
  }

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
        this.reloadTransactions();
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
        this.reloadTransactions();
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
        this.reloadTransactions();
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
      this.patch({ type: typeParam }, { resetPage: true });
    }

    this.getCategories();
    this.getAccounts();
    this.loadData();

    // Recarga el listado cuando se registra un movimiento desde el registro rápido.
    this.transactionEvents.created$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.reloadTransactions());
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

  /** Construye el query del backend a partir del estado (con overrides opcionales). */
  private buildQuery(s: TxState, overrides: Partial<TransactionQuery> = {}): TransactionQuery {
    return {
      type: s.type !== 'ALL' ? s.type : undefined,
      idAccount: s.idAccount ?? undefined,
      idCategory: s.idCategory ?? undefined,
      startDate: s.startDate ? this.fmtDate(s.startDate) : undefined,
      endDate: s.endDate ? this.fmtDate(s.endDate) : undefined,
      search: s.search.trim() || undefined,
      sortBy: s.sortBy,
      sortOrder: s.sortOrder,
      page: s.page,
      limit: s.rows,
      ...overrides,
    };
  }

  loadData() {
    // Listado paginado/ordenado/buscado en el servidor.
    this.transactions$ = this.state$.pipe(
      debounceTime(200),
      map((s) => {
        const query = this.buildQuery(s);
        return { key: JSON.stringify([s.reload, query]), query };
      }),
      distinctUntilChanged((a, b) => a.key === b.key),
      tap(() => this.isLoading$.next(true)),
      switchMap(({ query }) =>
        this.businessService.getTransactionsByUser(query).pipe(
          catchError((error) => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error al cargar transacciones',
              detail: error.error?.message || error.message || 'Ocurrió un error al cargar las transacciones',
            });
            return of({ data: emptyPaginated<TransactionModel>() }); // Paginado vacío para no romper la tabla
          }),
        ),
      ),
      tap((res) => (this.totalRecords = res.data?.pagination?.total ?? 0)),
      map((res) => res.data?.items ?? []),
      tap(() => this.isLoading$.next(false)),
    );
  }

  /** Paginación / ordenamiento disparados por la tabla (modo lazy). */
  onLazyLoad(event: TableLazyLoadEvent): void {
    const rows = event.rows ?? this.state$.value.rows;
    const first = event.first ?? 0;
    const page = Math.floor(first / rows) + 1;
    const sortField = Array.isArray(event.sortField) ? event.sortField[0] : event.sortField;
    const sortBy = sortField || undefined;
    const sortOrder = sortField ? (event.sortOrder === 1 ? 'ASC' : 'DESC') : undefined;
    this.first = first;
    this.rows = rows;
    this.patch({ page, rows, sortBy, sortOrder });
  }

  changeType() {
    this.patch({ type: this.currentType }, { resetPage: true });
  }

  filter($event: Event) {
    this.patch({ search: ($event.target as HTMLInputElement).value }, { resetPage: true });
  }

  // ---------- Filtros avanzados ----------

  onAccountChange() {
    this.patch({ idAccount: this.filterAccount }, { resetPage: true });
  }

  onCategoryChange() {
    this.patch({ idCategory: this.filterCategory }, { resetPage: true });
  }

  onDateRangeChange() {
    const start = this.filterDateRange?.[0] ?? null;
    const end = this.filterDateRange?.[1] ?? null;
    this.patch({ startDate: start, endDate: end }, { resetPage: true });
  }

  clearFilters() {
    this.filterAccount = null;
    this.filterCategory = null;
    this.filterDateRange = null;
    this.patch(
      { idAccount: null, idCategory: null, startDate: null, endDate: null },
      { resetPage: true },
    );
  }

  clearAccount() {
    this.filterAccount = null;
    this.patch({ idAccount: null }, { resetPage: true });
  }

  clearCategory() {
    this.filterCategory = null;
    this.patch({ idCategory: null }, { resetPage: true });
  }

  clearDateRange() {
    this.filterDateRange = null;
    this.patch({ startDate: null, endDate: null }, { resetPage: true });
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

  // ---------- Atajos de teclado ----------

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (this.viewDialogForm) return; // No interferir con el formulario abierto.
    const target = event.target as HTMLElement | null;
    const tag = target?.tagName?.toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || target?.isContentEditable === true;

    if (event.key === '/' && !typing) {
      event.preventDefault();
      this.searchInputRef?.nativeElement.focus();
    } else if ((event.key === 'n' || event.key === 'N') && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      this.newTransaction();
    } else if (event.key === 'Escape' && !typing && this.hasActiveFilters) {
      this.clearFilters();
    }
  }

  // ---------- Exportar ----------

  exportCsv() {
    // Exporta el conjunto filtrado completo (no solo la página actual), hasta el máximo del backend.
    const query = this.buildQuery(this.state$.value, {
      page: 1,
      limit: 100,
      sortBy: undefined,
      sortOrder: undefined,
    });

    this.businessService
      .getTransactionsByUser(query)
      .pipe(take(1))
      .subscribe((res) => {
        const transactions = res.data?.items ?? [];
        const total = res.data?.pagination?.total ?? transactions.length;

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

        const truncated = total > transactions.length;
        this.messageService.add({
          severity: truncated ? 'warn' : 'success',
          summary: truncated ? 'Exportación parcial' : 'Exportación lista',
          detail: truncated
            ? `Se exportaron las primeras ${transactions.length} de ${total} transacciones.`
            : `Se exportaron ${transactions.length} transacciones.`,
        });
      });
  }

  newTransaction() {
    this.viewDialogForm = true;
    this.transactionSelected = null;
  }

  stateOptions: any[] = [
    { label: 'Todas', value: 'ALL', icon: 'pi pi-list' },
    { label: 'Ingresos', value: 'INCOME', icon: 'pi pi-arrow-up-right' },
    { label: 'Gastos', value: 'EXPENSE', icon: 'pi pi-arrow-down-left' },
    // { label: 'Transferencias', value: 'TRANSFER', icon: 'pi pi-arrow-right-arrow-left' },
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
