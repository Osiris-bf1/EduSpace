import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map, switchMap, forkJoin, of } from 'rxjs';
import { GradeWeightConfig, SubjectGradeEntry } from '../models/grade-config.model';
import { environment } from '../../../environments/environment';

const DEFAULT_CONFIG: GradeWeightConfig = {
  note1Label: 'Devoir 1',
  note1Weight: 30,
  note2Label: 'Devoir 2',
  note2Weight: 30,
  examLabel: 'Examen',
  examWeight: 40,
};

@Injectable({ providedIn: 'root' })
export class GradeConfigService {
  private _config = signal<GradeWeightConfig>({ ...DEFAULT_CONFIG });
  private _entries = signal<SubjectGradeEntry[]>([]);

  readonly config = this._config.asReadonly();

  constructor(private http: HttpClient) {}

  loadConfig(): Observable<void> {
    return this.http.get<GradeWeightConfig>(`${environment.apiUrl}/grade-config`).pipe(
      tap(cfg => this._config.set(cfg)),
      map(() => void 0)
    );
  }

  updateConfig(cfg: GradeWeightConfig): Observable<void> {
    return this.http.put<GradeWeightConfig>(`${environment.apiUrl}/grade-config`, cfg).pipe(
      tap(updated => this._config.set(updated)),
      map(() => void 0)
    );
  }

  /** Charge les entrées pour un élève/période et crée celles qui manquent pour chaque matière. */
  loadAndEnsureEntries(studentId: string, period: string, subjects: string[]): Observable<void> {
    const params: Record<string, string> = { studentId, period };
    return this.http.get<SubjectGradeEntry[]>(`${environment.apiUrl}/grade-entries`, { params }).pipe(
      switchMap(existing => {
        const missing = subjects.filter(s => !existing.find(e => e.subject === s));
        const creates$ = missing.map(subject =>
          this.http.post<SubjectGradeEntry>(`${environment.apiUrl}/grade-entries`, {
            studentId, subject, period, teacher: '',
          })
        );
        return creates$.length
          ? forkJoin(creates$).pipe(map(created => [...existing, ...created]))
          : of(existing);
      }),
      tap(entries => this._entries.set(entries)),
      map(() => void 0)
    );
  }

  loadEntries(studentId: string, period?: string): Observable<void> {
    const params: Record<string, string> = { studentId };
    if (period) params['period'] = period;
    return this.http.get<SubjectGradeEntry[]>(`${environment.apiUrl}/grade-entries`, { params }).pipe(
      tap(entries => this._entries.set(entries)),
      map(() => void 0)
    );
  }

  getEntriesForStudent(studentId: string, period?: string): SubjectGradeEntry[] {
    return this._entries().filter(e =>
      e.studentId === studentId && (!period || e.period === period)
    );
  }

  getEntryForSubject(studentId: string, subject: string, period: string): SubjectGradeEntry | undefined {
    return this._entries().find(
      e => e.studentId === studentId && e.subject === subject && e.period === period
    );
  }

  calcAverage(entry: SubjectGradeEntry): number | null {
    const cfg = this._config();
    const parts: { value: number; weight: number }[] = [];
    if (entry.note1 !== undefined) parts.push({ value: entry.note1, weight: cfg.note1Weight });
    if (entry.note2 !== undefined) parts.push({ value: entry.note2, weight: cfg.note2Weight });
    if (entry.exam  !== undefined) parts.push({ value: entry.exam,  weight: cfg.examWeight });
    if (!parts.length) return null;
    const totalWeight = parts.reduce((s, p) => s + p.weight, 0);
    const weighted = parts.reduce((s, p) => s + p.value * (p.weight / totalWeight), 0);
    return Math.round(weighted * 100) / 100;
  }

  updateEntry(id: string, field: 'note1' | 'note2' | 'exam', value: number | undefined): Observable<void> {
    return this.http.put<SubjectGradeEntry>(`${environment.apiUrl}/grade-entries/${id}`, { field, value }).pipe(
      tap(updated => this._entries.update(list => list.map(e => e.id === id ? updated : e))),
      map(() => void 0)
    );
  }

  getAvailableSubjects(): string[] {
    return [...new Set(this._entries().map(e => e.subject))];
  }

  getOverallAverage(studentId: string, period?: string): number {
    const entries = this.getEntriesForStudent(studentId, period);
    const avgs = entries.map(e => this.calcAverage(e)).filter((v): v is number => v !== null);
    if (!avgs.length) return 0;
    return Math.round((avgs.reduce((s, a) => s + a, 0) / avgs.length) * 100) / 100;
  }

  generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
}
