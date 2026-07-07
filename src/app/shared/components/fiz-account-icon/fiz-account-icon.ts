import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

/**
 * Ícono de cuenta según su tipo (BANK / CASH / CARD), con el chip de color
 * correspondiente en light y dark. Centraliza el mapeo para que dashboard y
 * cuentas se vean igual.
 *
 * Uso: `<fiz-account-icon [type]="account.type" />`
 */
@Component({
  selector: 'fiz-account-icon',
  imports: [CommonModule],
  template: `
    <span class="flex h-10 w-10 items-center justify-center rounded-xl" [ngClass]="chipClass">
      <i [ngClass]="icon"></i>
    </span>
  `,
})
export class FizAccountIcon {
  @Input() type = '';

  get icon(): string {
    switch (this.type) {
      case 'BANK':
        return 'pi pi-building-columns';
      case 'CASH':
        return 'pi pi-money-bill';
      case 'CARD':
        return 'pi pi-credit-card';
      default:
        return 'pi pi-wallet';
    }
  }

  get chipClass(): string {
    switch (this.type) {
      case 'BANK':
        return 'bg-blue-100 text-blue-600 dark:bg-fiz-blue/15 dark:text-fiz-blue';
      case 'CASH':
        return 'bg-emerald-100 text-emerald-600 dark:bg-fiz-success/15 dark:text-fiz-success';
      case 'CARD':
        return 'bg-indigo-100 text-indigo-600 dark:bg-fiz-indigo/20 dark:text-fiz-indigo';
      default:
        return 'bg-gray-100 text-gray-500 dark:bg-fiz-elevated dark:text-fiz-text-2';
    }
  }
}
