import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toast } from "primeng/toast";

@Component({
  standalone: true,
  imports: [RouterOutlet, Toast],
  selector: 'auth-layout',
  template: `
    <div
      class="relative w-screen h-screen flex justify-center items-center overflow-hidden bg-fiz-bg-light dark:bg-fiz-bg px-4"
    >
      <!-- Decorative brand mesh -->
      <div
        class="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full bg-fiz-cyan/25  dark:bg-fiz-cyan/15"
      ></div>
      <div
        class="pointer-events-none absolute top-1/3 -right-24 h-[28rem] w-[28rem] rounded-full bg-fiz-indigo/25  dark:bg-fiz-indigo/20"
      ></div>
      <div
        class="pointer-events-none absolute -bottom-32 left-1/4 h-96 w-96 rounded-full bg-fiz-teal/25  dark:bg-fiz-teal/15"
      ></div>

      <p-toast [breakpoints]="{ '768px': { width: '90vw', right: '5vw', left: '5vw' } }"></p-toast>

      <div class="relative z-10 w-full flex justify-center">
        <router-outlet></router-outlet>
      </div>
    </div>
  `,
})
export class AuthLayoutComponent implements OnInit {
  constructor() {}

  ngOnInit() {}
}
