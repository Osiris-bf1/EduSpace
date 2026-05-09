import { Component, OnInit, signal, computed, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { LandingContentService } from '../../core/services/landing-content.service';
import { LpNavbarComponent, LpTab } from '../../shared/components/lp-navbar/lp-navbar.component';
import { LpFooterComponent } from '../../shared/components/lp-footer/lp-footer.component';
import { LpNewsCardComponent } from '../../shared/components/lp-news-card/lp-news-card.component';
import { environment } from '../../../environments/environment';

type Tab = LpTab;

interface ContactForm {
  name: string;
  email: string;
  subject: string;
  message: string;
}

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, LpNavbarComponent, LpFooterComponent, LpNewsCardComponent],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css',
})
export class LandingComponent implements OnInit {
  private landingService = inject(LandingContentService);
  private http = inject(HttpClient);

  content = this.landingService.content;
  menuOpen = signal(false);
  navScrolled = signal(false);
  activeTab = signal<Tab>('accueil');

  visibleNews = computed(() => this.content().news.filter(n => n.visible));

  // ── Contact form ─────────────────────────────────────────────────────────
  contactForm = signal<ContactForm>({ name: '', email: '', subject: '', message: '' });
  contactSending = signal(false);
  contactSent = signal(false);
  contactError = signal('');

  ngOnInit() {
    this.landingService.load().subscribe();
  }

  @HostListener('window:scroll')
  onScroll() {
    this.navScrolled.set(window.scrollY > 30);
  }

  toggleMenu() { this.menuOpen.set(!this.menuOpen()); }

  setTab(tab: Tab) {
    this.activeTab.set(tab);
    this.menuOpen.set(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  updateContact(field: keyof ContactForm, value: string) {
    this.contactForm.update(f => ({ ...f, [field]: value }));
  }

  get contactValid(): boolean {
    const f = this.contactForm();
    return !!f.name.trim() && !!f.email.trim() && !!f.message.trim();
  }

  sendContactMessage() {
    if (!this.contactValid || this.contactSending()) return;
    this.contactSending.set(true);
    this.contactError.set('');
    this.http.post(`${environment.apiUrl}/contact`, this.contactForm()).subscribe({
      next: () => {
        this.contactSending.set(false);
        this.contactSent.set(true);
        this.contactForm.set({ name: '', email: '', subject: '', message: '' });
      },
      error: () => {
        this.contactSending.set(false);
        this.contactError.set('Une erreur est survenue. Veuillez réessayer ou nous contacter par téléphone.');
      },
    });
  }

  resetContact() {
    this.contactSent.set(false);
    this.contactError.set('');
    this.contactForm.set({ name: '', email: '', subject: '', message: '' });
  }
}
