import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonDirective } from 'primeng/button';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TooltipModule } from 'primeng/tooltip';
import { InputText } from 'primeng/inputtext';
import { BlockUIModule } from 'primeng/blockui';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { MenuItem, MessageService } from 'primeng/api';
import { CuentaForm } from './cuenta-form/cuenta-form';
import { AccountModel } from '../../models/account.model';
import { BusinessService } from '../../../../core/services/business.service';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  finalize,
  map,
  Observable,
  of,
  shareReplay,
  startWith,
  switchMap,
  tap,
} from 'rxjs';
import { CuentaList } from './cuenta-list/cuenta-list';
import { emptyPaginated } from '../../../../core/common/response.model';
import { FizDataPanel, FizPageHeader } from '../../../../shared/components';
@Component({
  selector: 'app-cuentas',
  imports: [
    SelectButtonModule,
    CommonModule,
    FormsModule,
    ButtonDirective,
    TooltipModule,
    InputText,
    BlockUIModule,
    ProgressSpinnerModule,
    IconFieldModule,
    InputIconModule,
    CuentaForm,
    CuentaList,
    FizPageHeader,
    FizDataPanel,
  ],
  templateUrl: './cuentas.html',
  styleUrl: './cuentas.css',
})
export class CuentasComponent implements OnInit {
  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/principal/dashboard' };
  breadcrumbItems: MenuItem[] = [{ label: 'Finanzas' }, { label: 'Cuentas' }];
  visibleCount: any;
  accionesCategoriesList($event: { key: string; value: any }) {
    throw new Error('Method not implemented.');
  }
  cuentaSelected: AccountModel | null = null;
  isLoading: boolean = false;
  businessService = inject(BusinessService);
  messageService = inject(MessageService);

  cuentas$!: Observable<AccountModel[]>;
  private reloadTrigger$ = new BehaviorSubject<void>(undefined);
  private searchTerm$ = new BehaviorSubject<string>('');
  cuentas: AccountModel[] = [];

  private refreshTrigger$ = new BehaviorSubject<void>(undefined);
  private cuentasSource$!: Observable<AccountModel[]>;
  isLoading$ = new BehaviorSubject<boolean>(true);

  accionesCuenta($event: { key: string; value: AccountModel }) {
    if ($event.key === 'save') {
      if ($event.value.idAccount) {
        this.updateCuenta($event.value);
      } else {
        this.saveCuenta($event.value);
      }
    } else if ($event.key === 'delete') {
      this.deleteAccount($event.value);
    } else if ($event.key === 'edit') {
      this.cuentaSelected = $event.value;
      this.viewDialogForm = true;
    } else if ($event.key === 'create') {
      this.newAccount();
    }
  }

  ngOnInit() {
    this.setupReactivity();
  }

  private setupReactivity() {
    // A. Flujo del Backend: reacciona cada vez que hacemos refresh
    const cuentasBackend$ = this.reloadTrigger$.pipe(
      tap(() => this.isLoading$.next(true)),
      switchMap(() =>
        this.businessService.getAccountsByUser({ limit: 100 }).pipe(
          catchError((err) => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error al cargar cuentas',
              detail: err.error.message || err.message || 'Ocurrió un error al cargar las cuentas',
            });
            return of({ data: emptyPaginated<AccountModel>() });
          }),
        ),
      ),
      map((resp) => resp.data?.items ?? []),
      tap(() => this.isLoading$.next(false)),
    );

    // B. Flujo Final: Combina la lista del backend con el texto de búsqueda
    this.cuentas$ = combineLatest([cuentasBackend$, this.searchTerm$]).pipe(
      map(([cuentas, term]) => {
        if (!term) return cuentas; // Sin texto, retorna todo
        const termLower = term.toLowerCase();
        return cuentas.filter((c) => c.name.toLowerCase().includes(termLower));
      }),
    );
  }

  currentType: any;
  viewDialogForm: any;
  changeType() {
    throw new Error('Method not implemented.');
  }

  loadCuentas() {
    this.reloadTrigger$.next();
  }

  saveCuenta(cuenta: AccountModel) {
    this.isLoading = true;
    this.businessService.createAccount(cuenta).subscribe({
      next: (resp) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Cuenta creada',
          detail: 'La cuenta se ha creado exitosamente',
        });
        this.isLoading = false;

        this.viewDialogForm = false;
        this.loadCuentas();
        // this.refreshTrigger$.next();
      },
      error: (err) => {
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error al crear cuenta',
          detail: err.error.message || err.message || 'Ocurrió un error al crear la cuenta',
        });
      },
    });
  }

  updateCuenta(cuenta: AccountModel) {
    this.isLoading = true;
    // No reenviar el balance: el backend lo trataría como ajuste manual y
    // desalinearía el saldo del historial de transacciones.
    const { balance, ...payload } = cuenta;
    this.businessService.updateAccount(cuenta.idAccount!, payload as AccountModel).subscribe({
      next: (resp) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Cuenta actualizada',
          detail: 'La cuenta se ha actualizado exitosamente',
        });
        this.isLoading = false;

        this.viewDialogForm = false;
        this.loadCuentas();
        // this.refreshTrigger$.next();
      },
      error: (err) => {
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error al actualizar cuenta',
          detail: err.error.message || err.message || 'Ocurrió un error al actualizar la cuenta',
        });
      },
    });
  }

  deleteAccount(account: AccountModel) {
    this.isLoading = true;
    this.businessService.deleteAccount(account.idAccount!).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Cuenta eliminada',
          detail: 'La cuenta se ha eliminado exitosamente',
        });
        this.isLoading = false;
        this.viewDialogForm = false;
        this.loadCuentas();
      },
      error: (err) => {
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error al eliminar cuenta',
          detail: err.error.message || err.message || 'Ocurrió un error al eliminar la cuenta',
        });
      },
    });
  }

  stateOptions: any[] = [
    { label: 'Ingresos', value: 'INCOME', icon: 'pi pi-arrow-up-right' },
    { label: 'Gastos', value: 'EXPENSE', icon: 'pi pi-arrow-down-left' },
    { label: 'Todos', value: '', icon: 'pi pi-list' },
  ];

  newAccount() {
    this.viewDialogForm = true;
    this.cuentaSelected = null;
  }
  filter(event: Event) {
    const term = (event.target as HTMLInputElement).value;
    this.searchTerm$.next(term);
  }
}
