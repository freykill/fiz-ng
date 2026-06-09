import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { PasswordModule } from 'primeng/password';
import { CommonModule } from '@angular/common';
import { MessageService } from 'primeng/api';
import { AuthService } from '../../../../core/services/auth.service';
import { Router } from '@angular/router';
import { ResponseError } from '../../models/auth.model';

@Component({
  selector: 'app-register-component',
  standalone: true,
  imports: [CardModule, InputTextModule, ButtonModule, PasswordModule, ReactiveFormsModule, FormsModule, CommonModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
})
export class RegisterComponent implements OnInit {
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private authService = inject(AuthService);
  private router = inject(Router);
  isLoading = false;
  isDarkMode = false;
  private readonly themeStorageKey = 'fiz-theme';

  registerForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  ngOnInit() {
    this.loadThemePreference();
  }

  toggleTheme() {
    this.setTheme(!this.isDarkMode);
  }

  private loadThemePreference() {
    const storedTheme = localStorage.getItem(this.themeStorageKey);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    this.setTheme(storedTheme ? storedTheme === 'dark' : prefersDark);
  }

  private setTheme(isDarkMode: boolean) {
    this.isDarkMode = isDarkMode;
    document.documentElement.classList.toggle('dark', isDarkMode);
    localStorage.setItem(this.themeStorageKey, isDarkMode ? 'dark' : 'light');
  }

  getErrorMessage(field: string): string {
    const control = this.registerForm.get(field);
    if (control?.untouched && !control?.dirty) {
      return '';
    }
    if (control?.hasError('required')) {
      return 'Este campo es obligatorio';
    }
    if (field === 'email' && control?.hasError('email')) {
      return 'Correo electrónico no válido';
    }
    if (field === 'name' && control?.hasError('minlength')) {
      return 'El nombre debe tener al menos 2 caracteres';
    }
    if (field === 'password' && control?.hasError('minlength')) {
      return 'La contraseña debe tener al menos 6 caracteres';
    }
    return '';
  }

  register() {
    if (this.registerForm.valid) {
      const { name, email, password } = this.registerForm.value;

      this.isLoading = true;
      this.authService.register({ name, email, password }).subscribe({
        next: (response) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Registro exitoso',
            detail: 'Te has registrado correctamente. Ahora puedes iniciar sesión.',
          });

          this.isLoading = false;
          this.toLogin();
        },
        error: (error) => {
          const errorResponse = error.error as ResponseError;

          this.messageService.add({
            severity: 'error',
            summary: 'Error de registro',
            detail: errorResponse?.message || 'Ocurrió un error al registrarse.',
          });
          this.isLoading = false;
        },
      });
    } else {
      this.registerForm.markAllAsTouched();
      Object.values(this.registerForm.controls).forEach((control) => control.markAsDirty());
    }
  }

  toLogin() {
    this.router.navigate(['/auth/login']);
  }
}
