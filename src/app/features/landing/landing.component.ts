import { Component, signal, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css',
})
export class LandingComponent {
  menuOpen = signal(false);
  espaceOpen = signal(false);
  navScrolled = signal(false);

  @HostListener('window:scroll')
  onScroll() {
    this.navScrolled.set(window.scrollY > 30);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(e: MouseEvent) {
    const t = e.target as HTMLElement;
    if (!t.closest('.lp-espace-wrap')) {
      this.espaceOpen.set(false);
    }
  }

  toggleMenu() {
    this.menuOpen.set(!this.menuOpen());
  }

  scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    this.menuOpen.set(false);
    this.espaceOpen.set(false);
  }

  toggleEspace(e: MouseEvent) {
    e.stopPropagation();
    this.espaceOpen.set(!this.espaceOpen());
  }
}
