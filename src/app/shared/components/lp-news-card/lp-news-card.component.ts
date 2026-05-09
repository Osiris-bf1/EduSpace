import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NewsItem } from '../../../core/models/landing-content';

@Component({
  selector: 'app-lp-news-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './lp-news-card.component.html',
  styleUrl: './lp-news-card.component.css',
})
export class LpNewsCardComponent {
  @Input() item!: NewsItem;
  @Input() variant: 'card' | 'article' = 'card';

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}
