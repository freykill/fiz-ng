import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnInit, output, Output } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { Button } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ColorPickerModule } from 'primeng/colorpicker';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoriesModel } from '../../../../models/categories.mode';

@Component({
  selector: 'app-categories-form',
  imports: [
    DialogModule,
    CommonModule,
    Button,
    InputTextModule,
    SelectModule,
    ColorPickerModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  templateUrl: './categories-form.html',
})
export class CategoriesFormComponent implements OnInit {
  @Input() isLoading: boolean = false;
  @Input() currentType: string = 'INCOME';
  @Input() categorieSelected: CategoriesModel | null = null;
  @Input() viewDialogForm!: boolean;
  @Output() closeModal = new EventEmitter<void>();
  @Output() acciones = new EventEmitter<{ key: string; value: CategoriesModel }>();

  fb = inject(FormBuilder);

  visible: boolean = true;
  optionsCategories = [
    { name: 'Ingreso', code: 'INCOME' },
    { name: 'Gasto', code: 'EXPENSE' },
  ];
  color: any;
  formCategorias!: FormGroup;

  close() {
    if (!this.isLoading) {
      this.formCategorias.reset();
      this.closeModal.emit();
    }
  }

  ngOnInit() {
    this.formCategorias = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      type: [this.currentType, [Validators.required]],
      color: ['#4ade80', [Validators.required]],
    });

    if (this.categorieSelected) {
      this.formCategorias.patchValue({
        name: this.categorieSelected.name,
        type: this.categorieSelected.type,
        color: this.categorieSelected.color,
      });
    }
  }

  getMessage(field: string): string {
    const control = this.formCategorias.get(field);
    if (control?.untouched && !control?.dirty) {
      return '';
    }

    if (control?.errors?.['required']) {
      return 'El campo es requerido';
    }

    if (control?.errors?.['minlength']) {
      return 'El campo debe tener al menos 3 caracteres';
    }

    if (control?.errors?.['maxLength']) {
      return 'El campo debe tener al menos 3 caracteres';
    }

    return '';
  }

  save() {
    if (this.formCategorias.valid) {
      const payload: CategoriesModel = {
        name: this.formCategorias.get('name')?.value.trim(),
        type: this.formCategorias.get('type')?.value,
        color: this.formCategorias.get('color')?.value,
      };

      if (this.categorieSelected && this.categorieSelected.idCategory) {
        payload.idCategory = this.categorieSelected.idCategory;
      }

      this.acciones.emit({ key: 'save', value: payload });
    } else {
      this.formCategorias.markAllAsTouched();
      Object.values(this.formCategorias.controls).forEach((control) => control.markAsDirty());
    }
  }

  colorHexCodes: string[] = [
    '#4ade80', // green-400
    '#2dd4bf', // teal-400
    '#22d3ee', // cyan-400
    '#38bdf8', // sky-400
    '#3b82f6', // blue-500
    '#6366f1', // indigo-500
    '#8b5cf6', // violet-500
    '#d946ef', // fuchsia-500
    '#ec4899', // pink-500
    '#f43f5e', // rose-500
    '#ef4444', // red-500
    '#f97316', // orange-500
    '#f59e42', // amber-400
    '#fde047', // yellow-400
    '#a3e635', // lime-400
  ];

  selectColor(color: string) {
    this.formCategorias.get('color')?.setValue(color);
  }
}
