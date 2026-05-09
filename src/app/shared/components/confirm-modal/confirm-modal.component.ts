import { Component, Input, Output, EventEmitter } from '@angular/core';
import { ModalComponent } from '../modal/modal.component';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [ModalComponent],
  template: `
    <app-modal [show]="show" [icon]="icon" [title]="title" (closed)="cancelled.emit()">
      <div modal-body>
        <p class="confirm-msg">{{ message }}</p>
      </div>
      <div modal-footer>
        <button (click)="cancelled.emit()" class="btn btn-secondary">Annuler</button>
        <button (click)="confirmed.emit()" [class]="'btn ' + (danger ? 'btn-danger' : 'btn-primary')">
          {{ confirmLabel }}
        </button>
      </div>
    </app-modal>
  `,
  styles: [`.confirm-msg { font-size: 0.9375rem; color: var(--text); line-height: 1.65; margin: 0; }`],
})
export class ConfirmModalComponent {
  @Input() show = false;
  @Input() title = 'Confirmer';
  @Input() message = '';
  @Input() icon = '⚠️';
  @Input() confirmLabel = 'Confirmer';
  @Input() danger = false;
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
}
