import { Routes } from '@angular/router';
import { authGuard, loginGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  {
    path: 'auth',
    canActivate: [loginGuard],
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AuthRoutes),
  },
  {
    path: 'principal',
    canActivate: [authGuard],
    loadChildren: () => import('./features/business/business.routes').then((m) => m.BusinessRoutes),
  },
  {
    path: '',
    redirectTo: 'principal',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'principal',
  }
];
