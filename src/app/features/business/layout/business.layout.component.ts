import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from './sidebar/sidebar';
import { ToolbarComponent } from './toolbar/toolbar';
import { CommonModule } from '@angular/common';
import { Toast } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { QuickAddComponent } from './quick-add/quick-add';

@Component({
  imports: [RouterOutlet, SidebarComponent, ToolbarComponent, CommonModule, Toast, ConfirmDialogModule, QuickAddComponent],
  selector: 'business-layout',
  template: `
    <div class=" w-screen h-screen flex flex-col relative bg-white dark:bg-fiz-bg">

      <p-toast [breakpoints]="{'768px': {width: '90vw', right: '5vw', left: '5vw'}}"></p-toast>
      <p-confirmdialog />

      <app-toolbar [isSidebarOpen]="isSidebarOpen" class="md:static fixed w-full z-50 bg-white dark:bg-fiz-surface" (toggleSidebar)="toggleSidebar()"></app-toolbar>
      <div class="flex-1 flex relative">
        <app-sidebar
          class="bg-white dark:bg-fiz-surface transition-all z-50 duration-300 overflow-hidden top-27 md:static fixed h-screen md:h-auto md:opacity-100 opacity-100"
          [ngClass]="{ 'w-75 ': isSidebarOpen, 'w-0 ': !isSidebarOpen }"
        ></app-sidebar>

        <main class="flex-1 overflow-auto p-10 pt-30 md:pt-10 dark:bg-fiz-bg">

          <router-outlet></router-outlet>
        </main>

      </div>

      <app-quick-add></app-quick-add>
    </div>
  `,
})
export class BusinessLayoutComponent implements OnInit {
  isSidebarOpen = true;
  constructor() {}

  ngOnInit() {}

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }
}
