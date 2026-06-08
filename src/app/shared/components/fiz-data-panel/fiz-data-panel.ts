import { Component, Input } from '@angular/core';

@Component({
  selector: 'fiz-data-panel',
  imports: [],
  templateUrl: './fiz-data-panel.html',
  styleUrl: './fiz-data-panel.css',
})
export class FizDataPanel {
  @Input() title = '';
  @Input() description = '';
}
