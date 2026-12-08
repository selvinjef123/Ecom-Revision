import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-alert-banner',
  standalone: true,
  template: `
    @if (message) {
      <div
        [style.background]="type === 'error' ? '#fee2e2' : '#dcfce7'"
        [style.color]="type === 'error' ? '#991b1b' : '#166534'"
        style="padding: 0.75rem 1rem; border-radius: 6px; margin-bottom: 1rem; border: 1px solid currentColor;"
      >
        {{ message }}
      </div>
    }
  `
})
export class AlertBannerComponent {
  @Input() message = '';
  @Input() type: 'error' | 'success' = 'error';
}