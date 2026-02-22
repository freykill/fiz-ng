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
    // {
    //   label: 'Dashboard',
    //   icon: 'pi pi-home',
    //   route: '/principal/dashboard',
    // },

    // Core de la app
    {
      label: 'Finanzas',
      icon: 'pi pi-wallet',
      children: [
        { label: 'Dashboard', icon: 'pi pi-home', route: '/principal/dashboard' },
        { label: 'Categorias', icon: 'pi pi-plus', route: '/principal/categories' },
        { label: 'Cuentas', icon: 'pi pi-list', route: '/principal/cuentas' },
        { label: 'Transacciones', icon: 'pi pi-calendar', route: '/principal/transactions' },
      ],
    },

    {
      label: 'Configuracion',
      icon: 'pi pi-tags',
      children: [
        { label: 'Usuarios', icon: 'pi pi-tag', route: '/principal/users' },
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
