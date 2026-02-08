import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from './sidebar/sidebar';
import { ToolbarComponent } from './toolbar/toolbar';
import { CommonModule } from '@angular/common';

@Component({
  imports: [RouterOutlet, SidebarComponent, ToolbarComponent, CommonModule],
  selector: 'business-layout',
  template: `
    <div class="bg-gray-100 w-screen h-screen flex flex-col">

      <app-toolbar [isSidebarOpen]="isSidebarOpen" (toggleSidebar)="toggleSidebar()" ></app-toolbar>
      <div class="flex-1 flex relative ">

        <app-sidebar class="bg-white h-screen transition-all duration-300 overflow-hidden md:static fixed md:opacity-100 opacity-80" [ngClass]="{ 'w-58 ': isSidebarOpen, 'w-0 ': !isSidebarOpen }"></app-sidebar>

        <main  class="flex-1 overflow-auto bg-amber-400 p-4">
        <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
})
export class BusinessLayoutComponent implements OnInit {
  isSidebarOpen = true;
  constructor() {}

  ngOnInit() {}

  toggleSidebar(){
    this.isSidebarOpen = !this.isSidebarOpen;
  }


}
