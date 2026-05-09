import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LandingContent } from '../../../core/models/landing-content';
import { LpTab } from '../lp-navbar/lp-navbar.component';

@Component({
  selector: 'app-lp-footer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './lp-footer.component.html',
  styleUrl: './lp-footer.component.css',
})
export class LpFooterComponent {
  @Input() content!: LandingContent;
  @Output() tabChange = new EventEmitter<LpTab>();

  year = new Date().getFullYear();
}
