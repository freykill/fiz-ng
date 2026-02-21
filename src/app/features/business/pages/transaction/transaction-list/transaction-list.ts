import { Component, Input, input } from '@angular/core';
import { TableModule } from 'primeng/table';
import { TransactionModel } from '../../../models/transactions.model';
import { CategoriesModel } from '../../../models/categories.mode';
import { AccountModel } from '../../../models/account.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-transaction-list',
  imports: [TableModule, CommonModule],
  templateUrl: './transaction-list.html',
  styleUrl: './transaction-list.css',
})
export class TransactionList {

  @Input() transactions: TransactionModel[] = [];
  @Input() isLoading: boolean = false;
  @Input() categoriesOptiones: CategoriesModel[] = [];
  @Input() accountsOptiones: AccountModel[] = [];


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
