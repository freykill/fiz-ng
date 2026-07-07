import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Button } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { BudgetModel } from '../../../models/budget.model';
import { CategoriesModel } from '../../../models/categories.mode';

@Component({
  selector: 'app-budget-form',
  imports: [CommonModule, ReactiveFormsModule, DialogModule, Button, SelectModule, InputNumberModule],
  templateUrl: './budget-form.html',
})
export class BudgetForm implements OnInit {
  @Input() isLoading = false;
  @Input() viewDialogForm!: boolean;
  @Input() budgetSelected: BudgetModel | null = null;
  /** Categorías de gasto disponibles (sin presupuesto en el mes seleccionado). */
  @Input() categories: CategoriesModel[] = [];
  @Input() monthLabel = '';
  @Output() closeModal = new EventEmitter<void>();
  @Output() acciones = new EventEmitter<{ key: string; value: { amount: number; idCategory: number | null } }>();

  private fb = inject(FormBuilder);
  formBudget!: FormGroup;

  ngOnInit() {
    this.formBudget = this.fb.group({
      idCategory: [null as number | null, this.budgetSelected ? [] : [Validators.required]],
      amount: [null as number | null, [Validators.required, Validators.min(0.01)]],
    });

    if (this.budgetSelected) {
      this.formBudget.patchValue({
        idCategory: this.budgetSelected.category.idCategory,
        amount: this.budgetSelected.amount,
      });
      // Solo se puede cambiar el monto: la categoría y el mes identifican al presupuesto.
      this.formBudget.get('idCategory')?.disable();
    }
  }

  close() {
    if (!this.isLoading) {
      this.formBudget.reset();
      this.closeModal.emit();
    }
  }

  getMessage(field: string): string {
    const control = this.formBudget.get(field);
    if (control?.untouched && !control?.dirty) {
      return '';
    }
    if (control?.errors?.['required']) {
      return 'El campo es requerido';
    }
    if (control?.errors?.['min']) {
      return 'El monto debe ser mayor a 0';
    }
    return '';
  }

  save() {
    if (this.formBudget.valid) {
      this.acciones.emit({
        key: 'save',
        value: {
          amount: this.formBudget.get('amount')?.value,
          idCategory: this.formBudget.get('idCategory')?.getRawValue() ?? null,
        },
      });
    } else {
      this.formBudget.markAllAsTouched();
      Object.values(this.formBudget.controls).forEach((control) => control.markAsDirty());
    }
  }
}
