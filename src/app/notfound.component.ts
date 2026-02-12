import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonDirective } from 'primeng/button';

@Component({
  standalone: true,
  selector: 'app-notfound',
  template: `
    <div class="w-screen h-screen flex flex-col items-center justify-center bg-white">
      <div class="z-10 flex flex-col items-center">
        <img src="/logo.png" width="150" alt="Logo" class="mb-6 drop-shadow-xl" />
        <h1 class="text-7xl font-extrabold text-blue-600 mb-2">404</h1>
        <p class="text-2xl text-gray-700 mb-8">Página no encontrada</p>
        <button pButton severity="info" (click)="goToLogin()">Volver al inicio</button>
      </div>
    </div>
  `,
  imports: [ButtonDirective],
})
export class NotFoundComponent {
  constructor(private router: Router) {}

  goToLogin() {
    this.router.navigate(['/auth/login']);
  }
}
