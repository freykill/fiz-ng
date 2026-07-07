import { Component, inject, Inject, OnDestroy, OnInit } from '@angular/core';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CommonModule } from '@angular/common';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { AuthService } from '../../../../core/services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { ResponseError } from '../../models/auth.model';
import { BlockUIModule } from 'primeng/blockui';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

@Component({
  selector: 'app-login-component',
  imports: [
    CardModule,
    InputTextModule,
    FormsModule,
    ButtonModule,
    ReactiveFormsModule,
    CommonModule,
    MessageModule,
    PasswordModule,
    BlockUIModule,
    ProgressSpinnerModule,
    IconFieldModule,
    InputIconModule,
  ],
  templateUrl: './login-component.html',
  styleUrls: ['./login-component.css'],
  // providers: [MessageService]
})
export class LoginComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private messageService = inject(MessageService);
  private router = inject(Router);
  loginForm: FormGroup = new FormGroup({});
  isLoading = false;
  isDarkMode = false;
  private readonly themeStorageKey = 'fiz-theme';

  ngOnInit() {
    this.loadThemePreference();
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
  }

  ngOnDestroy() {
    this.isLoading = false;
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
    const control = this.loginForm.get(field);

    if (control?.untouched && !control?.dirty) {
      return '';
    }

    if (control?.hasError('required')) {
      return 'Debes ingresar un valor';
    }
    if (control?.hasError('email')) {
      return 'Correo electrónico no válido';
    }
    return '';
  }

  async login() {
    if (this.loginForm.valid) {
      this.isLoading = true;

      this.authService.login(this.loginForm.value).subscribe({
        next: async (response) => {
          this.isLoading = false;
          this.authService.setSession(response);

          this.messageService.add({
            severity: 'success',
            summary: 'Inicio de sesión exitoso',
            detail: '¡Has iniciado sesión correctamente!',
          });

          this.router.navigate(['/principal/dashboard']);
        },
        error: (error: HttpErrorResponse) => {
          const errorResponse = error.error as ResponseError;
          this.messageService.add({
            severity: 'error',
            summary: 'Error de inicio de sesión',
            detail: errorResponse?.message || 'Ocurrió un error al iniciar sesión.',
          });
          this.isLoading = false;
        },
      });
    } else {
      this.loginForm.markAllAsTouched();
    }
  }

  /** Autollena las credenciales de la cuenta demo e inicia sesión de una vez. */
  loginDemo() {
    if (this.isLoading) return;
    this.loginForm.patchValue({ email: 'test@test.com', password: 'test12345' });
    this.login();
  }
}
