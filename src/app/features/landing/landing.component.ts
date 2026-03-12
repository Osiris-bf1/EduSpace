import { Component, signal, computed, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LandingContentService } from '../../core/services/landing-content.service';

type Tab = 'accueil' | 'actualites' | 'services' | 'contact';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css',
})
export class LandingComponent {
  private landingService = inject(LandingContentService);

  content = this.landingService.content;

  menuOpen = signal(false);
  navScrolled = signal(false);
  activeTab = signal<Tab>('accueil');

  visibleNews = computed(() =>
    this.content().news.filter(n => n.visible)
  );

  @HostListener('window:scroll')
  onScroll() {
    this.navScrolled.set(window.scrollY > 30);
  }

  toggleMenu() {
    this.menuOpen.set(!this.menuOpen());
  }

  setTab(tab: Tab) {
    this.activeTab.set(tab);
    this.menuOpen.set(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}
