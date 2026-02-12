import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { MenuModule } from 'primeng/menu';

@Component({
  selector: 'app-sidebar',
  imports: [MenuModule, CommonModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class SidebarComponent implements OnInit {
  // vamos a capturar la rut ay pintar el menu dependiendo de la ruta
  router = inject(Router);
  currentRuta = '';
  expandedIndex: number | null = null;

  menu = [
    {
      label: 'Dashboard',
      icon: 'pi pi-home',
      route: '/principal/dashboard',
    },

    // Core de la app
    {
      label: 'Transacciones',
      icon: 'pi pi-wallet',
      children: [
        { label: 'Nueva transacción', icon: 'pi pi-plus', route: '/principal/transacciones/nueva' },
        { label: 'Listado', icon: 'pi pi-list', route: '/principal/transacciones' },
        { label: 'Calendario', icon: 'pi pi-calendar', route: '/principal/transacciones/calendario' },
      ],
    },

    {
      label: 'Categorías',
      icon: 'pi pi-tags',
      children: [
        { label: 'Categorías', icon: 'pi pi-tag', route: '/principal/categories' },
        { label: 'Presupuestos', icon: 'pi pi-sliders-h', route: '/principal/presupuestos' }, // opcional pero pro
      ],
    },

    {
      label: 'Cuentas',
      icon: 'pi pi-credit-card',
      children: [
        { label: 'Mis cuentas', icon: 'pi pi-briefcase', route: '/principal/cuentas' },
        { label: 'Transferencias', icon: 'pi pi-arrow-right-arrow-left', route: '/principal/cuentas/transferencias' },
      ],
    },

    {
      label: 'Reportes',
      icon: 'pi pi-chart-bar',
      children: [
        { label: 'Resumen mensual', icon: 'pi pi-chart-line', route: '/principal/reportes/resumen' },
        { label: 'Por categoría', icon: 'pi pi-chart-pie', route: '/principal/reportes/categorias' },
        { label: 'Flujo de caja', icon: 'pi pi-sort-alt', route: '/principal/reportes/flujo-caja' },
        { label: 'Exportar', icon: 'pi pi-download', route: '/principal/reportes/exportar' },
      ],
    },

    // Lo que ya tienes (seguridad)
    {
      label: 'Gestión',
      icon: 'pi pi-cog',
      children: [
        { label: 'Usuarios', icon: 'pi pi-users', route: '/principal/usuarios' },
        { label: 'Roles', icon: 'pi pi-id-card', route: '/principal/roles' },
        { label: 'Sesiones', icon: 'pi pi-shield', route: '/principal/sesiones' }, // recomendado por tu sistema
      ],
    },

    {
      label: 'Configuración',
      icon: 'pi pi-sliders-v',
      children: [
        { label: 'Perfil', icon: 'pi pi-user', route: '/principal/config/perfil' },
        { label: 'Preferencias', icon: 'pi pi-cog', route: '/principal/config/preferencias' },
      ],
    },
  ];

  ngOnInit(): void {
    this.currentRuta = this.router.url;
    this.menu.forEach((item, idx) => {
      if (item?.children) {
        item.children.forEach((child) => {
          if (this.currentRuta.includes(child.route)) {
            this.expandedIndex = idx;
          }
        });
      }
    });
  }

  navigateTo(route: string) {
    this.router.navigate([route]);
    this.currentRuta = route;
  }

  contieneRuta(child?: { label: string; icon: string; route: string }[]): boolean {
    if (!child) return false;

    for (const element of child) {
      if (this.currentRuta.includes(element.route)) {
        return true;
      }
    }

    return false;
  }

  toggleSubmenu(idx: number) {
    this.expandedIndex = this.expandedIndex === idx ? null : idx;
  }
}
