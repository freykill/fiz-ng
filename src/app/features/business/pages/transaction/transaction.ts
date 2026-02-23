import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonDirective } from 'primeng/button';
import { IconField } from "primeng/iconfield";
import { InputIcon } from "primeng/inputicon";
import { SelectButton, SelectButtonModule } from "primeng/selectbutton";
import { CategoriesFormComponent } from '../categories/components/categories-form/categories-form';
import { CategoriesList } from '../categories/components/categories-list/categories-list';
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
import { BehaviorSubject, catchError, combineLatest, map, Observable, of, switchMap, tap } from 'rxjs';
import { text } from '@primeuix/themes/aura/inlinemessage';
import { TransactionList } from "./transaction-list/transaction-list";
import { Toast } from "primeng/toast";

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
    TableModule,
    TransactionForm,
    TransactionList,
],
  templateUrl: './transaction.html',
  styleUrl: './transaction.css',
})
export class Transaction implements OnInit {
  businessService = inject(BusinessService);
  messageService = inject(MessageService);

  currentType: string = 'ALL';
  transactions$!: Observable<TransactionModel[]>;
  typeTransaction$: BehaviorSubject<string> = new BehaviorSubject<string>(this.currentType);
  searchTerm$: BehaviorSubject<string> = new BehaviorSubject<string>('');
  tiggerReload$ = new BehaviorSubject<void>(undefined);
  isLoading$ = new BehaviorSubject<boolean>(false);

  viewDialogForm: boolean = false;
  products: any[] = [];
  isLoading = false;
  transactionSelected: TransactionModel | null = null;

  categoriesOptiones: CategoriesModel[] = [];
  accountsOptiones: AccountModel[] = [];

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
    this.getCategories();
    this.getAccounts();
    this.loadData();
  }

  accionesTransactionList($event: { key: string; value: TransactionModel }) {
    if ($event.key === 'edit') {
      this.transactionSelected = $event.value;
      this.viewDialogForm = true;
    } else if ($event.key === 'delete') {
      this.deleteTransaction($event.value);
    }
  }

  loadData() {
    const sourceTransacionts$ = combineLatest([this.tiggerReload$, this.typeTransaction$]).pipe(
      tap(() => this.isLoading$.next(true)),
      switchMap(([_, type]) =>
        this.businessService.getTransactionsByUser(type).pipe(
          catchError((error) => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error al cargar transacciones',
              detail: error.error.message || error.message || 'Ocurrió un error al cargar las transacciones',
            });
            return of({ data: [] as TransactionModel[] }); // Retorna un array vacío en caso de error para evitar que la app se rompa
          }),
        ),
      ),
      map((res) => res.data || []),
      tap(() => this.isLoading$.next(false)),
    );

    this.transactions$ = combineLatest([sourceTransacionts$, this.searchTerm$]).pipe(
      map(([transactions, searchTerm]) => {
        let filteredTransactions = transactions;
        if (searchTerm) {
          const termLower = searchTerm.toLowerCase();
          filteredTransactions = filteredTransactions.filter((t) => t.description.toLowerCase().includes(termLower));
        }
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

  newTransaction() {
    this.viewDialogForm = true;
    this.transactionSelected = null;
  }

  stateOptions: any[] = [
    { label: 'Todas', value: 'ALL', icon: 'pi pi-list' },
    { label: 'Ingresos', value: 'INCOME', icon: 'pi pi-arrow-up-right' },
    { label: 'Gastos', value: 'EXPENSE', icon: 'pi pi-arrow-down-left' },
    // { label: 'Trasferencias', value: 'TRANSFER', icon: 'pi pi-exchange' },
  ];

  getCategories() {
    this.businessService.getCategories().subscribe({
      next: (res) => {
        if (res.data && res.data?.length > 0) {
          this.categoriesOptiones = res.data;
        }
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
    this.businessService.getAccountsByUser().subscribe({
      next: (res) => {
        if (res.data && res.data?.length > 0) {
          this.accountsOptiones = res.data;
        }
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
