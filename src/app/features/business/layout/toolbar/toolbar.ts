import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { label } from '@primeuix/themes/aura/metergroup';
import { MenuItem } from 'primeng/api';
import { ButtonDirective, ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { AuthService } from '../../../../core/services/auth.service';
import { Router } from '@angular/router';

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

  clickToggleSidebar() {
    this.toggleSidebar.emit();
  }

  ngOnInit() {
    this.items = [
      {
        label: 'freykill@gmail.com',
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
