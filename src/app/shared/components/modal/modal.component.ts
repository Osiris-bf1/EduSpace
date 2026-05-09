import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.css',
})
export class ModalComponent {
  @Input() show = false;
  @Input() icon = '';
  @Input() title = '';
  @Input() wide = false;
  @Output() closed = new EventEmitter<void>();
}
