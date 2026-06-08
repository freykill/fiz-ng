import { Component, Input } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';

@Component({
  selector: 'fiz-page-header',
  imports: [BreadcrumbModule],
  templateUrl: './fiz-page-header.html',
  styleUrl: './fiz-page-header.css',
})
export class FizPageHeader {
  @Input() title = '';
  @Input() description = '';
  @Input() breadcrumbHome?: MenuItem;
  @Input() breadcrumbItems: MenuItem[] = [];
}
