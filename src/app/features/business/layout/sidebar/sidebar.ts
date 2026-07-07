import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

type SidebarItem = {
  label: string;
  icon: string;
  route: string;
};

type SidebarSection = {
  label: string;
  items: SidebarItem[];
};

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class SidebarComponent implements OnInit {
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  currentRuta = '';

  sections: SidebarSection[] = [
    {
      label: 'Principal',
      items: [
        { label: 'Dashboard', icon: 'pi pi-objects-column', route: '/principal/dashboard' },
        { label: 'Transacciones', icon: 'pi pi-arrow-right-arrow-left', route: '/principal/transactions' },
        { label: 'Presupuestos', icon: 'pi pi-chart-pie', route: '/principal/budgets' },
        { label: 'Cuentas', icon: 'pi pi-wallet', route: '/principal/cuentas' },
        { label: 'Categorías', icon: 'pi pi-tags', route: '/principal/categories' },
      ],
    },
    {
      label: 'Configuración',
      items: [{ label: 'Perfil', icon: 'pi pi-user', route: '/principal/usuarios' }],
    },
  ];

  ngOnInit(): void {
    this.currentRuta = this.router.url;

    // Mantiene el item activo sincronizado aunque la navegación ocurra fuera del sidebar.
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => (this.currentRuta = event.urlAfterRedirects));
  }

  navigateTo(route: string) {
    this.router.navigate([route]);
  }

  isRouteActive(route: string): boolean {
    const current = this.currentRuta.split('?')[0];
    return current === route || current.startsWith(`${route}/`);
  }
}
