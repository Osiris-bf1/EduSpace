import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';
import { LandingContent, NewsItem, StatItem, FeatureItem } from '../models/landing-content';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LandingContentService {
  private _content = signal<LandingContent>(this.emptyContent());

  readonly content = this._content.asReadonly();

  constructor(private http: HttpClient) {}

  load(): Observable<void> {
    return this.http.get<LandingContent>(`${environment.apiUrl}/landing`).pipe(
      tap(data => this._content.set(data)),
      map(() => void 0)
    );
  }

  update(partial: Partial<LandingContent>): Observable<void> {
    return this.http.put<LandingContent>(`${environment.apiUrl}/landing`, partial).pipe(
      tap(data => this._content.set(data)),
      map(() => void 0)
    );
  }

  updateNews(news: NewsItem[]): Observable<void> {
    return this.http.put<NewsItem[]>(`${environment.apiUrl}/landing/news`, news).pipe(
      tap(updated => this._content.update(c => ({ ...c, news: updated }))),
      map(() => void 0)
    );
  }

  updateStats(stats: StatItem[]): Observable<void> {
    return this.http.put<StatItem[]>(`${environment.apiUrl}/landing/stats`, stats).pipe(
      tap(updated => this._content.update(c => ({ ...c, stats: updated }))),
      map(() => void 0)
    );
  }

  updateFeatures(features: FeatureItem[]): Observable<void> {
    return this.http.put<FeatureItem[]>(`${environment.apiUrl}/landing/features`, features).pipe(
      tap(updated => this._content.update(c => ({ ...c, features: updated }))),
      map(() => void 0)
    );
  }

  generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  private emptyContent(): LandingContent {
    return {
      schoolName: '',
      schoolTagline: '',
      heroTitle: '',
      heroSubtitle: '',
      heroButtonText: 'Se connecter',
      heroVisible: true,
      stats: [],
      statsVisible: true,
      news: [],
      features: [],
      featuresTitle: '',
      featuresSubtitle: '',
      featuresVisible: true,
      contactTitle: '',
      contactAddress: '',
      contactPhone: '',
      contactEmail: '',
      contactHours: '',
      contactVisible: true,
    };
  }
}
