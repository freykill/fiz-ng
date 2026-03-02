import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { label } from '@primeuix/themes/aura/metergroup';
import { MenuItem } from 'primeng/api';
import { ButtonDirective, ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { AuthService } from '../../../../core/services/auth.service';
import { Router } from '@angular/router';
import { fromEvent, map, startWith } from 'rxjs';

@Component({
  selector: 'app-toolbar',
  imports: [ButtonDirective, ButtonModule, CommonModule, MenuModule],
  templateUrl: './toolbar.html',
  styleUrl: './toolbar.css',
})
export class ToolbarComponent {
  @Output() toggleSidebar = new EventEmitter<void>();
  @Input() isSidebarOpen!: boolean;
  items: MenuItem[] | undefined;
  authService = inject(AuthService);
  private router = inject(Router);
  isDarkMode$ = this.createDarkModeObservable();
  clickToggleSidebar() {
    this.toggleSidebar.emit();
  }


   private createDarkModeObservable() {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    return fromEvent<MediaQueryListEvent>(mediaQuery, 'change').pipe(
      map(event => event.matches),
      startWith(mediaQuery.matches) // Valor inicial
    );
  }


  ngOnInit() {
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

  getName(){
    const user = this.authService.getUser()?.name;
    return user ? user : 'Usuario';
  }

  getEmail(){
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
      }
    });
  }
}
