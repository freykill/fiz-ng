import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Button } from 'primeng/button';
import { ColorPickerModule } from 'primeng/colorpicker';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { AccountModel } from '../../../models/account.model';
import { DatePickerModule } from 'primeng/datepicker';
import { InputNumberModule } from 'primeng/inputnumber';

@Component({
  selector: 'app-cuenta-form',
  imports: [
    DialogModule,
    CommonModule,
    Button,
    InputTextModule,
    SelectModule,
    ColorPickerModule,
    FormsModule,
    ReactiveFormsModule,
    DialogModule,
    CommonModule,
    Button,
    InputTextModule,
    SelectModule,
    DatePickerModule,
    ColorPickerModule,
    FormsModule,
    ReactiveFormsModule,
    InputNumberModule,
  ],
  templateUrl: './cuenta-form.html',
  styleUrl: './cuenta-form.css',
})
export class CuentaForm {
  @Input() isLoading: boolean = false;
  @Input() currentType: string = 'INCOME';
  @Input() cuentaSelected: AccountModel | null = null;
  @Input() viewDialogForm!: boolean;
  @Output() closeModal = new EventEmitter<void>();
  @Output() acciones = new EventEmitter<{ key: string; value: AccountModel }>();

  fb = inject(FormBuilder);

  visible: boolean = true;
  typeOptions = [
    { name: 'Banco', code: 'BANK' },
    { name: 'Efectivo', code: 'CASH' },
    { name: 'Tarjeta', code: 'CARD' },
  ];
  /** Monedas comunes (el backend acepta cualquier código ISO 4217). */
  currencyOptions = ['USD', 'EUR', 'COP', 'MXN', 'ARS', 'CLP', 'PEN', 'BRL', 'BOB'];
  formAccount!: FormGroup;

  close() {
    if (!this.isLoading) {
      this.formAccount.reset();
      this.closeModal.emit();
    }
  }

  ngOnInit() {
    this.formAccount = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      type: [this.currentType, [Validators.required]],
      balance: [0],
      currency: ['USD', [Validators.required]],
    });

    if (this.cuentaSelected) {
      this.formAccount.patchValue({
        name: this.cuentaSelected.name,
        type: this.cuentaSelected.type,
        balance: this.cuentaSelected.balance,
        currency: this.cuentaSelected.currency || 'USD',
      });

      // El balance lo mueven las transacciones; editarlo aquí desalinearía el historial.
      this.formAccount.get('balance')?.disable();
    }
  }

  getMessage(field: string): string {
    const control = this.formAccount.get(field);
    if (control?.untouched && !control?.dirty) {
      return '';
    }

    if (control?.errors?.['required']) {
      return 'El campo es requerido';
    }

    if (control?.errors?.['minlength']) {
      return 'El campo debe tener al menos 3 caracteres';
    }

    if (control?.errors?.['maxlength']) {
      return 'El campo debe tener como máximo 100 caracteres';
    }

    return '';
  }

  save() {
    if (this.formAccount.valid) {
      const payload: AccountModel = {
        name: this.formAccount.get('name')?.value.trim(),
        type: this.formAccount.get('type')?.value,
        balance: this.formAccount.get('balance')?.getRawValue() || 0,
        currency: this.formAccount.get('currency')?.value,
      };

      if (this.cuentaSelected && this.cuentaSelected.idAccount) {
        payload.idAccount = this.cuentaSelected.idAccount;
      }

      this.acciones.emit({ key: 'save', value: payload });
    } else {
      this.formAccount.markAllAsTouched();
      Object.values(this.formAccount.controls).forEach((control) => control.markAsDirty());
    }
  }
}
