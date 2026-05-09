import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LandingContent } from '../../../core/models/landing-content';

export type LpTab = 'accueil' | 'actualites' | 'services' | 'contact';

@Component({
  selector: 'app-lp-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './lp-navbar.component.html',
  styleUrl: './lp-navbar.component.css',
})
export class LpNavbarComponent {
  @Input() content!: LandingContent;
  @Input() activeTab: LpTab = 'accueil';
  @Input() navScrolled = false;
  @Input() menuOpen = false;
  @Output() tabChange = new EventEmitter<LpTab>();
  @Output() menuToggle = new EventEmitter<void>();

  tabs: { key: LpTab; label: string; icon: string }[] = [
    { key: 'accueil',    label: 'Accueil',    icon: '🏠' },
    { key: 'actualites', label: 'Actualités', icon: '📰' },
    { key: 'services',   label: 'Services',   icon: '⚡' },
    { key: 'contact',    label: 'Contact',    icon: '📞' },
  ];
}
