import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

/**
 * Estado vacío reutilizable: ícono, título, descripción y un slot para una
 * acción (botón). Estandariza el "sin datos" / onboarding en toda la app.
 *
 * Uso:
 * ```html
 * <fiz-empty-state icon="pi pi-wallet" title="Aún no tienes cuentas"
 *   description="Crea tu primera cuenta para empezar a registrar movimientos.">
 *   <button pButton (click)="new()">Nueva cuenta</button>
 * </fiz-empty-state>
 * ```
 */
@Component({
  selector: 'fiz-empty-state',
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      <div
        class="flex h-16 w-16 items-center justify-center rounded-2xl bg-fiz-purple/10 text-fiz-purple dark:bg-fiz-purple/15"
      >
        <i [ngClass]="icon" class="text-2xl"></i>
      </div>
      <h4 class="text-base font-semibold text-gray-800 dark:text-fiz-text">{{ title }}</h4>
      @if (description) {
        <p class="max-w-sm text-sm text-gray-500 dark:text-fiz-text-3">{{ description }}</p>
      }
      <div class="mt-2 empty:hidden">
        <ng-content></ng-content>
      </div>
    </div>
  `,
})
export class FizEmptyState {
  @Input() icon = 'pi pi-inbox';
  @Input() title = 'Sin datos';
  @Input() description = '';
}
