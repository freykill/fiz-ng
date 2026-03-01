import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toast } from "primeng/toast";

@Component({
  standalone: true,
  imports: [RouterOutlet, Toast],
  selector: 'auth-layout',
  template: `
    <div class="bg-gray-100 dark:bg-gray-900 w-screen h-screen flex justify-center items-center">
            <p-toast [breakpoints]="{'768px': {width: '90vw', right: '5vw', left: '5vw'}}"></p-toast>

      <router-outlet></router-outlet>
    </div>
  `,
})
export class AuthLayoutComponent implements OnInit {
  constructor() {}

  ngOnInit() {}
}
