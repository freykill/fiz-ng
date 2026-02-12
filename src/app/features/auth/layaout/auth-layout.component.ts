import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterOutlet],
  selector: 'auth-layout',
  template: `
    <div class="bg-gray-100 w-screen h-screen flex justify-center items-center">
      <router-outlet></router-outlet>
    </div>
  `,
})
export class AuthLayoutComponent implements OnInit {
  constructor() {}

  ngOnInit() {}
}
