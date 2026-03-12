import { Injectable, signal } from '@angular/core';
import { LandingContent, NewsItem, StatItem, FeatureItem } from '../models/landing-content';

@Injectable({ providedIn: 'root' })
export class LandingContentService {
  private _content = signal<LandingContent>(this.defaultContent());

  readonly content = this._content.asReadonly();

  update(partial: Partial<LandingContent>) {
    this._content.update(c => ({ ...c, ...partial }));
  }

  updateNews(news: NewsItem[]) {
    this._content.update(c => ({ ...c, news }));
  }

  updateStats(stats: StatItem[]) {
    this._content.update(c => ({ ...c, stats }));
  }

  updateFeatures(features: FeatureItem[]) {
    this._content.update(c => ({ ...c, features }));
  }

  generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  private defaultContent(): LandingContent {
    return {
      schoolName: 'EduSpace',
      schoolTagline: 'Portail Scolaire',

      heroTitle: 'Bienvenue sur le portail scolaire EduSpace',
      heroSubtitle: 'Accédez à vos notes, emploi du temps, absences et bien plus encore depuis un seul espace sécurisé.',
      heroButtonText: 'Accéder à mon espace',
      heroVisible: true,

      stats: [
        { id: '1', label: 'Élèves inscrits', value: '320', icon: '👨‍🎓' },
        { id: '2', label: 'Professeurs', value: '45', icon: '👩‍🏫' },
        { id: '3', label: 'Classes', value: '12', icon: '🏫' },
        { id: '4', label: 'Taux de réussite', value: '98%', icon: '🏆' },
      ],
      statsVisible: true,

      news: [
        {
          id: '1',
          title: 'Réunion parents-professeurs',
          excerpt: 'La prochaine réunion parents-professeurs aura lieu le 15 mars de 17h à 20h.',
          content: 'La prochaine réunion parents-professeurs aura lieu le 15 mars de 17h à 20h. Merci de venir avec votre carnet de correspondance.',
          date: '2026-03-01',
          category: 'Événement',
          visible: true,
        },
        {
          id: '2',
          title: 'Résultats du brevet blanc',
          excerpt: 'Les résultats du brevet blanc sont maintenant disponibles dans votre espace élève.',
          content: 'Les résultats du brevet blanc sont disponibles dans votre espace élève. Félicitations à tous pour vos efforts !',
          date: '2026-02-20',
          category: 'Notes',
          visible: true,
        },
        {
          id: '3',
          title: 'Sortie scolaire au musée',
          excerpt: 'Une sortie scolaire est prévue au musée d\'art moderne le 22 mars pour les élèves de 3ème.',
          content: 'Les élèves de 3ème participeront à une sortie au musée d\'art moderne le 22 mars. L\'autorisation parentale est à remettre avant le 10 mars.',
          date: '2026-02-15',
          category: 'Sortie',
          visible: true,
        },
      ],

      features: [
        { id: '1', title: 'Emploi du temps', description: 'Consultez votre emploi du temps semaine par semaine avec toutes vos matières.', icon: '📅' },
        { id: '2', title: 'Notes & Résultats', description: 'Suivez vos notes et moyennes par matière tout au long de l\'année.', icon: '📊' },
        { id: '3', title: 'Messagerie', description: 'Communiquez facilement avec les professeurs et l\'administration.', icon: '✉️' },
        { id: '4', title: 'Absences', description: 'Consultez et gérez les absences et retards en temps réel.', icon: '📋' },
        { id: '5', title: 'Bibliothèque', description: 'Accédez au catalogue de la bibliothèque et gérez vos emprunts.', icon: '📚' },
        { id: '6', title: 'Paiements', description: 'Suivez les paiements de scolarité, cantine et activités.', icon: '💳' },
      ],
      featuresTitle: 'Tout ce dont vous avez besoin',
      featuresSubtitle: 'Un portail complet pour gérer la vie scolaire au quotidien.',
      featuresVisible: true,

      contactTitle: 'Nous contacter',
      contactAddress: '12 rue de l\'École, 75001 Paris',
      contactPhone: '01 23 45 67 89',
      contactEmail: 'contact@eduspace.fr',
      contactHours: 'Lun-Ven : 8h00 – 17h00',
      contactVisible: true,
    };
  }
}
