import { Routes } from '@angular/router';
import { BusinessLayoutComponent } from './layout/business.layout.component';

export const BusinessRoutes: Routes = [
  {
    path: '',
    component: BusinessLayoutComponent,
    children: [
      {
        path: 'usuarios',
        loadComponent: () => import('./pages/usuarios-component/usuarios-component').then((m) => m.UsuariosComponent),
      },
      {
        path: 'categories',
        loadComponent: () => import('./pages/categories/categories').then((m) => m.CategoriesComponent),
      },
      {
        path: 'cuentas',
        loadComponent: () => import('./pages/cuentas/cuentas').then((m) => m.CuentasComponent),
      },
      {
        path: 'transactions',
        loadComponent: () => import('./pages/transaction/transaction').then((m) => m.Transaction),
      },
      {
        path: 'budgets',
        loadComponent: () => import('./pages/budgets/budgets').then((m) => m.BudgetsComponent),
      },
      {
        path: 'dashboard',
        loadComponent: () => import('../business/pages/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
    ],
  },
];
