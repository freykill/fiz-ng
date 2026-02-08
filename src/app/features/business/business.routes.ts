import { Routes } from '@angular/router';
import { BusinessLayoutComponent } from './layout/business.layout.component';

export const BusinessRoutes: Routes = [
  {
    path: '',
    component: BusinessLayoutComponent,
    children: [],
  },
];
