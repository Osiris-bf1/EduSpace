import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LandingContentService } from '../../../core/services/landing-content.service';
import { LandingContent, NewsItem, StatItem, FeatureItem } from '../../../core/models/landing-content';
import { ImageUploadComponent } from '../../../shared/components/image-upload/image-upload.component';

type Section = 'hero' | 'stats' | 'news' | 'features' | 'contact' | 'general';

@Component({
  selector: 'app-landing-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, ImageUploadComponent],
  templateUrl: './landing-admin.component.html',
  styleUrl: './landing-admin.component.css',
})
export class LandingAdminComponent {
  private landingService = inject(LandingContentService);

  content = this.landingService.content;
  activeSection = signal<Section>('hero');
  saved = signal(false);
  editingNewsId = signal<string | null>(null);

  // Draft local editable copy
  draft = signal<LandingContent>({ ...this.content() });

  sections: { key: Section; label: string; icon: string }[] = [
    { key: 'general',  label: 'Général',      icon: '⚙️' },
    { key: 'hero',     label: 'Accueil',       icon: '🏠' },
    { key: 'stats',    label: 'Statistiques',  icon: '📊' },
    { key: 'news',     label: 'Actualités',    icon: '📰' },
    { key: 'features', label: 'Services',      icon: '⚡' },
    { key: 'contact',  label: 'Contact',       icon: '📞' },
  ];

  setSection(s: Section) {
    this.activeSection.set(s);
  }

  // ---- Generic field update ----
  updateField<K extends keyof LandingContent>(key: K, value: LandingContent[K]) {
    this.draft.update(d => ({ ...d, [key]: value }));
  }

  // ---- Stats ----
  addStat() {
    const newStat: StatItem = { id: this.landingService.generateId(), label: 'Nouveau stat', value: '0', icon: '📌' };
    this.draft.update(d => ({ ...d, stats: [...d.stats, newStat] }));
  }

  updateStat(id: string, field: keyof StatItem, value: string) {
    this.draft.update(d => ({
      ...d,
      stats: d.stats.map(s => s.id === id ? { ...s, [field]: value } : s)
    }));
  }

  removeStat(id: string) {
    this.draft.update(d => ({ ...d, stats: d.stats.filter(s => s.id !== id) }));
  }

  // ---- News ----
  addNews() {
    const item: NewsItem = {
      id: this.landingService.generateId(),
      title: 'Nouvelle actualité',
      excerpt: '',
      content: '',
      date: new Date().toISOString().slice(0, 10),
      category: 'Événement',
      visible: true,
    };
    this.draft.update(d => ({ ...d, news: [item, ...d.news] }));
    this.editingNewsId.set(item.id);
  }

  updateNews(id: string, field: keyof NewsItem, value: string | boolean) {
    this.draft.update(d => ({
      ...d,
      news: d.news.map(n => n.id === id ? { ...n, [field]: value } : n)
    }));
  }

  removeNews(id: string) {
    this.draft.update(d => ({ ...d, news: d.news.filter(n => n.id !== id) }));
    if (this.editingNewsId() === id) this.editingNewsId.set(null);
  }

  toggleEditNews(id: string) {
    this.editingNewsId.set(this.editingNewsId() === id ? null : id);
  }

  // ---- Features ----
  addFeature() {
    const feat: FeatureItem = { id: this.landingService.generateId(), title: 'Nouveau service', description: '', icon: '🔧' };
    this.draft.update(d => ({ ...d, features: [...d.features, feat] }));
  }

  updateFeature(id: string, field: keyof FeatureItem, value: string) {
    this.draft.update(d => ({
      ...d,
      features: d.features.map(f => f.id === id ? { ...f, [field]: value } : f)
    }));
  }

  removeFeature(id: string) {
    this.draft.update(d => ({ ...d, features: d.features.filter(f => f.id !== id) }));
  }

  // ---- Images ----
  setHeroImage(url: string | null) {
    this.draft.update(d => ({ ...d, heroImageUrl: url ?? undefined }));
  }

  setLogoImage(url: string | null) {
    this.draft.update(d => ({ ...d, schoolLogoUrl: url ?? undefined }));
  }

  setNewsImage(id: string, url: string | null) {
    this.draft.update(d => ({
      ...d,
      news: d.news.map(n => n.id === id ? { ...n, imageUrl: url ?? undefined } : n)
    }));
  }

  setFeatureImage(id: string, url: string | null) {
    this.draft.update(d => ({
      ...d,
      features: d.features.map(f => f.id === id ? { ...f, imageUrl: url ?? undefined } : f)
    }));
  }

  // ---- Save / Reset ----
  save() {
    this.landingService.update(this.draft());
    this.saved.set(true);
    setTimeout(() => this.saved.set(false), 2500);
  }

  reset() {
    this.draft.set({ ...this.content() });
  }
}
