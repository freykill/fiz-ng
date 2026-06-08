import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Button } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { UpdateUserRequest, UserModel } from '../../../../auth/models/user.model';

@Component({
  selector: 'app-perfil-form',
  imports: [DialogModule, CommonModule, Button, InputTextModule, ReactiveFormsModule],
  templateUrl: './perfil-form.html',
  styleUrl: './perfil-form.css',
})
export class PerfilForm implements OnInit {
  @Input() isLoading: boolean = false;
  @Input() userSelected: UserModel | null = null;
  @Input() viewDialogForm!: boolean;
  @Output() closeModal = new EventEmitter<void>();
  @Output() acciones = new EventEmitter<{ key: string; value: UpdateUserRequest }>();

  private fb = inject(FormBuilder);
  form!: FormGroup;

  ngOnInit() {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    });

    if (this.userSelected) {
      this.form.patchValue({ name: this.userSelected.name, email: this.userSelected.email });
    }
  }

  getMessage(field: string): string {
    const control = this.form.get(field);
    if (control?.untouched && !control?.dirty) return '';
    if (control?.errors?.['required']) return 'El campo es requerido';
    if (control?.errors?.['email']) return 'Ingresa un correo valido';
    if (control?.errors?.['maxlength']) return 'Excede el maximo de caracteres permitido';
    return '';
  }

  close() {
    if (!this.isLoading) {
      this.form.reset();
      this.closeModal.emit();
    }
  }

  save() {
    if (this.form.valid) {
      const payload: UpdateUserRequest = {
        name: this.form.get('name')?.value.trim(),
        email: this.form.get('email')?.value.trim(),
      };
      this.acciones.emit({ key: 'save', value: payload });
    } else {
      this.form.markAllAsTouched();
      Object.values(this.form.controls).forEach((control) => control.markAsDirty());
    }
  }
}
