import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Button } from 'primeng/button';
import { ColorPickerModule } from 'primeng/colorpicker';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { TransactionModel } from '../../../models/transactions.model';
import { CategoriesModel } from '../../../models/categories.mode';
import { AccountModel } from '../../../models/account.model';
import { InputNumberModule } from 'primeng/inputnumber';

@Component({
  selector: 'app-transaction-form',
  imports: [
    DialogModule,
    CommonModule,
    Button,
    InputTextModule,
    SelectModule,
    DatePickerModule,
    ColorPickerModule,
    FormsModule,
    ReactiveFormsModule,
    InputNumberModule
  ],
  templateUrl: './transaction-form.html',
  styleUrl: './transaction-form.css',
})
export class TransactionForm {
  @Input() isLoading: boolean = false;
  @Input() currentType: string = 'INCOME';
  @Input() transactionSelected: TransactionModel | null = null;
  @Input() viewDialogForm!: boolean;

  @Input() categoriesOptiones: CategoriesModel[] = [];
  @Input() accountsOptiones: AccountModel[] = [];
  categoriesOptionesFiltered: CategoriesModel[] = [];
  @Output() closeModal = new EventEmitter<void>();
  @Output() acciones = new EventEmitter<{ key: string; value: TransactionModel }>();

  fb = inject(FormBuilder);

  visible: boolean = true;
  transactionTypes = [
    { name: 'Gasto', code: 'EXPENSE' },
    { name: 'Ingreso', code: 'INCOME' },
    // { name: 'Transferencia', code: 'TRANSFER' },
  ];

  accounts = [
    // Esto debería venir de un servicio
    // { id: 1, name: 'Banco Pichincha' },
    // { id: 2, name: 'Efectivo' },
  ];

  categories = [
    // Esto debería venir de un servicio
    // { id: 1, name: 'Alimentación' },
    // { id: 2, name: 'Transporte' },
  ];

  formTransaction!: FormGroup;

  close() {
    if (!this.isLoading) {
      this.formTransaction.reset();
      this.closeModal.emit();
    }
  }

  ngOnInit() {
    this.formTransaction = this.fb.group({
      type: ['', [Validators.required]],
      amount: ['', [Validators.required, Validators.min(0.01)]],
      description: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]],
      account: ['', [Validators.required]],
      category: [''],
      date: [new Date(), [Validators.required]],
    });

    this.categoriesOptionesFiltered = this.categoriesOptiones;

    this.formTransaction.get('type')?.valueChanges.subscribe((value) => {
      this.formTransaction.get('category')?.reset();
      // this.formTransaction.get('account')?.reset();

      if (value === 'TRANSFER') {
        this.categoriesOptionesFiltered = this.categoriesOptiones;
      } else if (value === 'INCOME') {
        this.categoriesOptionesFiltered = this.categoriesOptiones.filter((cat) => cat.type === 'INCOME');
      } else if (value === 'EXPENSE') {
        this.categoriesOptionesFiltered = this.categoriesOptiones.filter((cat) => cat.type === 'EXPENSE');
      }
    });

    if (this.transactionSelected) {
      this.formTransaction.patchValue({
        type: this.transactionSelected.type,
        amount: this.transactionSelected.amount,
        description: this.transactionSelected.description,
        // account: this.transactionSelected.accountId,
        // category: this.transactionSelected.categoryId,
        // date: this.transactionSelected.date,
      });
    }
  }

  getMessage(field: string): string {
    const control = this.formTransaction.get(field);
    if (control?.untouched && !control?.dirty) {
      return '';
    }

    if (control?.errors?.['required']) {
      return 'El campo es requerido';
    }

    if (control?.errors?.['minlength']) {
      return `El campo debe tener al menos ${control.errors['minlength'].requiredLength} caracteres`;
    }

    if (control?.errors?.['maxlength']) {
      return `El campo debe tener como máximo ${control.errors['maxlength'].requiredLength} caracteres`;
    }

    if (control?.errors?.['min']) {
      return 'El monto debe ser mayor a 0';
    }

    return '';
  }

  save() {
    if (this.formTransaction.valid) {
      const payload: TransactionModel = {
        type: this.formTransaction.value.type,
        amount: this.formTransaction.value.amount,
        description: this.formTransaction.value.description,
        idAccount: this.formTransaction.value.account,
        idCategory: this.formTransaction.value.category,
        transactionDate: this.formTransaction.value.date,
      };

      if (this.transactionSelected && this.transactionSelected.idTransaction) {
        payload.idTransaction = this.transactionSelected.idTransaction;
      }
      this.acciones.emit({ key: 'save', value: payload });
    } else {
      this.formTransaction.markAllAsTouched();
      Object.values(this.formTransaction.controls).forEach((control) => control.markAsDirty());
    }
  }
}
