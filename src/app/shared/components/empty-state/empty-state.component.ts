import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="empty-state card">
      <span class="icon">{{ icon }}</span>
      <h3>{{ title }}</h3>
      <p>{{ message }}</p>
    </div>
  `,
})
export class EmptyStateComponent {
  @Input() icon = '📭';
  @Input() title = '';
  @Input() message = '';
}
