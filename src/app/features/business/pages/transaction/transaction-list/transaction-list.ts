import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { TransactionModel } from '../../../models/transactions.model';
import { CategoriesModel } from '../../../models/categories.mode';
import { AccountModel } from '../../../models/account.model';
import { CommonModule } from '@angular/common';
import { ButtonDirective } from "primeng/button";
import { ConfirmationService } from 'primeng/api';
import { FizEmptyState } from '../../../../../shared/components';

@Component({
  selector: 'app-transaction-list',
  imports: [TableModule, CommonModule, ButtonDirective, FizEmptyState],
  templateUrl: './transaction-list.html',
  styleUrl: './transaction-list.css',
})
export class TransactionList {
  @Input() transactions: TransactionModel[] = [];
  @Input() isLoading: boolean = false;
  @Input() categoriesOptiones: CategoriesModel[] = [];
  @Input() accountsOptiones: AccountModel[] = [];
  @Input() totalRecords = 0;
  @Input() rows = 10;
  @Input() first = 0;
  @Output() acciones = new EventEmitter<{ key: string; value: TransactionModel }>();
  @Output() lazyLoad = new EventEmitter<TableLazyLoadEvent>();
  confirmationService = inject(ConfirmationService);

  getAccountsName(id: number): string {
    return this.accountsOptiones.find((c) => c.idAccount === id)?.name || '';
  }

  getCategoriesName(id: number): string {
    return this.categoriesOptiones.find((c) => c.idCategory === id)?.name || '';
  }

  getStyleCategoriesColor(idCategory: number): any {
    const category = this.categoriesOptiones.find((c) => c.idCategory === idCategory);
    if (!category) return {};
    return category.color;
  }

  edit(transaction: TransactionModel) {
    this.acciones.emit({ key: 'edit', value: transaction });
  }

  create() {
    this.acciones.emit({ key: 'create', value: null as any });
  }

  delete(transaction: TransactionModel) {
    this.confirmationService.confirm({
      message: '¿Está seguro de que desea eliminar esta transacción?',
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: {
        label: 'Cancelar',
        severity: 'secondary',
        outlined: true,
      },
      acceptButtonProps: {
        label: 'Eliminar',
        severity: 'danger',
      },
      accept: () => {
        this.acciones.emit({ key: 'delete', value: transaction });
      },
    });
  }

  getIconsWithStyleByType(type: string): string {
    switch (type) {
      case 'INCOME':
        return 'pi pi-arrow-up-right text-green-500 border border-green-500 rounded-full  p-1';
      case 'EXPENSE':
        return 'pi pi-arrow-down-left text-red-500 border border-red-500 rounded-full  p-1';
      case 'TRANSFER':
        return 'pi pi-exchange text-blue-500 border border-blue-500 rounded-full  p-1';
      default:
        return '';
    }
  }
}
