import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { ButtonDirective, ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { AuthService } from '../../../../core/services/auth.service';
import { Router } from '@angular/router';
import { SessionIndicatorComponent } from '../session-indicator/session-indicator';

@Component({
  selector: 'app-toolbar',
  imports: [ButtonDirective, ButtonModule, CommonModule, MenuModule, SessionIndicatorComponent],
  templateUrl: './toolbar.html',
  styleUrl: './toolbar.css',
})
export class ToolbarComponent {
  @Output() toggleSidebar = new EventEmitter<void>();
  @Input() isSidebarOpen!: boolean;
  items: MenuItem[] | undefined;
  authService = inject(AuthService);
  private router = inject(Router);
  isDarkMode = false;
  private readonly themeStorageKey = 'fiz-theme';

  clickToggleSidebar() {
    this.toggleSidebar.emit();
  }

  ngOnInit() {
    this.loadThemePreference();
    this.items = [
      {
        label: this.getEmail(),
        items: [
          {
            label: 'Cerrar sesión',
            icon: 'pi pi-sign-out',
            command: () => this.singnOut(),
          },
        ],
      },
    ];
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

  getName() {
    const user = this.authService.getUser()?.name;
    return user ? user : 'Usuario';
  }

  /** Iniciales para el avatar (máx. 2, ej: "Freddy Diaz" → "FD"). */
  getInitials(): string {
    const parts = this.getName().trim().split(/\s+/);
    const initials = parts
      .slice(0, 2)
      .map((p) => p.charAt(0).toUpperCase())
      .join('');
    return initials || 'U';
  }

  getEmail() {
    const email = this.authService.getUser()?.email;
    return email ? email : 'Email no disponible';
  }

  singnOut() {
    this.authService.logout().subscribe({
      next: () => {
        this.authService.clearSession();
        this.router.navigate(['/auth/login']);
      },
      error: (err) => {
        this.authService.clearSession();
        this.router.navigate(['/auth/login']);
      },
    });
  }
}
