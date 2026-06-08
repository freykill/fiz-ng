import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService } from 'primeng/api';
import { BusinessService } from '../../../../core/services/business.service';
import { TransactionEventsService } from '../../../../core/services/transaction-events.service';
import { CategoriesModel } from '../../models/categories.mode';
import { AccountModel } from '../../models/account.model';
import { TransactionModel } from '../../models/transactions.model';

/**
 * Registro rápido flotante: un FAB siempre visible que abre un mini-formulario
 * "monto primero" con defaults inteligentes (última cuenta/tipo/categoría usados)
 * para anotar un movimiento en segundos desde cualquier pantalla.
 */
@Component({
  selector: 'app-quick-add',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    InputNumberModule,
    InputTextModule,
    SelectModule,
    DatePickerModule,
    SelectButtonModule,
    TooltipModule,
  ],
  templateUrl: './quick-add.html',
})
export class QuickAddComponent implements OnInit {
  private fb = inject(FormBuilder);
  private businessService = inject(BusinessService);
  private messageService = inject(MessageService);
  private events = inject(TransactionEventsService);

  visible = false;
  isLoading = false;

  accounts: AccountModel[] = [];
  categories: CategoriesModel[] = [];
  categoriesFiltered: CategoriesModel[] = [];

  typeOptions = [
    { label: 'Gasto', value: 'EXPENSE', icon: 'pi pi-arrow-down-left' },
    { label: 'Ingreso', value: 'INCOME', icon: 'pi pi-arrow-up-right' },
  ];

  form!: FormGroup;

  private readonly LS_TYPE = 'fiz-quickadd-type';
  private readonly LS_ACCOUNT = 'fiz-quickadd-account';

  ngOnInit() {
    const lastType = localStorage.getItem(this.LS_TYPE) || 'EXPENSE';
    this.form = this.fb.group({
      type: [lastType, Validators.required],
      amount: [null, [Validators.required, Validators.min(0.01)]],
      description: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]],
      account: [null, Validators.required],
      category: [null],
      date: [new Date(), Validators.required],
    });

    this.form.get('type')!.valueChanges.subscribe((type: string) => this.applyTypeFilter(type));

    this.loadOptions();
  }

  open() {
    // Limpia los campos del movimiento pero conserva los defaults inteligentes.
    this.form.patchValue({
      amount: null,
      description: '',
      date: new Date(),
      category: this.lastCategoryFor(this.form.get('type')!.value),
    });
    this.form.markAsUntouched();
    this.form.markAsPristine();
    this.loadOptions();
    this.visible = true;
  }

  onShow() {
    // Foco automático en el monto para registrar al toque.
    setTimeout(() => {
      const el = document.getElementById('quickAmount') as HTMLInputElement | null;
      el?.focus();
      el?.select();
    }, 120);
  }

  close() {
    if (!this.isLoading) {
      this.visible = false;
    }
  }

  private loadOptions() {
    this.businessService.getAccountsByUser({ limit: 100 }).subscribe({
      next: (res) => {
        this.accounts = res.data?.items ?? [];
        const accountControl = this.form.get('account')!;
        if (!accountControl.value) {
          const lastAcc = Number(localStorage.getItem(this.LS_ACCOUNT));
          const exists = this.accounts.find((a) => a.idAccount === lastAcc);
          accountControl.setValue(exists ? lastAcc : (this.accounts[0]?.idAccount ?? null));
        }
      },
    });

    this.businessService.getCategories({ limit: 100 }).subscribe({
      next: (res) => {
        this.categories = res.data?.items ?? [];
        this.applyTypeFilter(this.form.get('type')!.value);
        if (!this.form.get('category')!.value) {
          this.form.get('category')!.setValue(this.lastCategoryFor(this.form.get('type')!.value));
        }
      },
    });
  }

  private applyTypeFilter(type: string) {
    this.categoriesFiltered = this.categories.filter((c) => c.type === type);
    const categoryControl = this.form.get('category')!;
    const current = categoryControl.value;
    if (current && !this.categoriesFiltered.find((c) => c.idCategory === current)) {
      categoryControl.setValue(this.lastCategoryFor(type));
    }
  }

  private lastCategoryFor(type: string): number | null {
    const value = Number(localStorage.getItem(`fiz-quickadd-cat-${type}`));
    return value ? value : null;
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      Object.values(this.form.controls).forEach((control) => control.markAsDirty());
      return;
    }

    const value = this.form.value;
    const payload: TransactionModel = {
      type: value.type,
      amount: value.amount,
      description: value.description,
      idAccount: value.account,
      idCategory: value.category ?? null,
      transactionDate: value.date,
    };

    this.isLoading = true;
    this.businessService.createTransaction(payload).subscribe({
      next: () => {
        this.isLoading = false;
        this.visible = false;

        // Persiste los defaults inteligentes para el próximo registro.
        localStorage.setItem(this.LS_TYPE, value.type);
        localStorage.setItem(this.LS_ACCOUNT, String(value.account));
        if (value.category) {
          localStorage.setItem(`fiz-quickadd-cat-${value.type}`, String(value.category));
        }

        this.messageService.add({
          severity: 'success',
          summary: 'Movimiento registrado',
          detail: value.type === 'INCOME' ? 'Ingreso anotado correctamente' : 'Gasto anotado correctamente',
        });
        this.events.notifyCreated();
      },
      error: (err) => {
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'No se pudo registrar',
          detail: err.error?.message || err.message || 'Ocurrió un error al guardar el movimiento',
        });
      },
    });
  }

  getError(field: string): string {
    const control = this.form.get(field);
    if (!control || (control.untouched && !control.dirty)) {
      return '';
    }
    if (control.errors?.['required']) {
      return 'Requerido';
    }
    if (control.errors?.['min']) {
      return 'El monto debe ser mayor a 0';
    }
    if (control.errors?.['minlength']) {
      return `Mínimo ${control.errors['minlength'].requiredLength} caracteres`;
    }
    if (control.errors?.['maxlength']) {
      return `Máximo ${control.errors['maxlength'].requiredLength} caracteres`;
    }
    return '';
  }
}
