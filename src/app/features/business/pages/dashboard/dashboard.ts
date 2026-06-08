import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { ButtonDirective } from 'primeng/button';
import { BusinessService } from '../../../../core/services/business.service';
import { AccountSummary, CategoryExpense, DashboardSummary, RecentTransaction } from '../../models/dashboard.model';
import { MenuItem, MessageService } from 'primeng/api';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';
import { FizPageHeader } from '../../../../shared/components';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, FizPageHeader],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {

  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/principal/dashboard' };
  breadcrumbItems: MenuItem[] = [{ label: 'Finanzas' }, { label: 'Dashboard' }];

  businessService = inject(BusinessService);
  messageService = inject(MessageService);
  routerService = inject(Router);

  dashboardSummary$ = new BehaviorSubject<DashboardSummary | null>(null);
  accountsSummary$ = new BehaviorSubject<AccountSummary[]>([]);
  recentTransactions$ = new BehaviorSubject<RecentTransaction[]>([]);
  expenseByCategory$ = new BehaviorSubject<CategoryExpense[]>([]);

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData() {

    this.businessService.getDashboardSummary().subscribe({
      next: (resp) => {
        if(resp.data){
          this.dashboardSummary$.next(resp.data);
        }
      },
      error: (err) => {
        console.error('Error loading dashboard summary:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error loading dashboard summary' });
      },
    });


  this.businessService.getAccountsSummary().subscribe({
    next: (resp) => {
      if (resp.data) {
        this.accountsSummary$.next(resp.data);
      }
    },
    error: (err) => {
      console.error('Error loading accounts summary:', err);
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error loading accounts summary' });
    },
  });


   this.businessService.getRecentTransactions().subscribe({
    next: (resp) => {
      if (resp.data) {
        this.recentTransactions$.next(resp.data);
      }
    },
    error: (err) => {
      console.error('Error loading recent transactions:', err);
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error loading recent transactions' });
    },
  });


  this.businessService.getExpensesByCategory().subscribe({
    next: (resp) => {
      if (resp.data) {
        this.expenseByCategory$.next(resp.data);
      }
    },
    error: (err) => {
      console.error('Error loading expenses by category:', err);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Error loading expenses by category  ',
      });
    },
  });







  }

  goTo(route: string) {
    this.routerService.navigate([route]);
  }



  accounts = [
    { idAccount: 1, name: 'Banco Pichincha', type: 'BANK', balance: 5420.5 },
    { idAccount: 2, name: 'Efectivo', type: 'CASH', balance: 250.0 },
    { idAccount: 3, name: 'Tarjeta Visa', type: 'CARD', balance: -1200.0 },
  ];



}
