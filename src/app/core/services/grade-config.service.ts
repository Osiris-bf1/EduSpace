import { Injectable, signal } from '@angular/core';
import { GradeWeightConfig, SubjectGradeEntry } from '../models/grade-config.model';

const DEFAULT_CONFIG: GradeWeightConfig = {
  note1Label: 'Devoir 1',
  note1Weight: 30,
  note2Label: 'Devoir 2',
  note2Weight: 30,
  examLabel: 'Examen',
  examWeight: 40,
};

const MOCK_ENTRIES: SubjectGradeEntry[] = [
  { id: 'sg1', studentId: 'stu-1', subject: 'Mathématiques',   period: 'Trimestre 1', note1: 16,   note2: 14.5, exam: 17,   teacher: 'M. Dupont' },
  { id: 'sg2', studentId: 'stu-1', subject: 'Français',        period: 'Trimestre 1', note1: 13,   note2: 15,   exam: 14,   teacher: 'Mme Bernard' },
  { id: 'sg3', studentId: 'stu-1', subject: 'Anglais',         period: 'Trimestre 1', note1: 18,   note2: undefined, exam: 17.5, teacher: 'Mme Smith' },
  { id: 'sg4', studentId: 'stu-1', subject: 'Physique-Chimie', period: 'Trimestre 1', note1: 12,   note2: undefined, exam: 11.5, teacher: 'M. Rousseau' },
  { id: 'sg5', studentId: 'stu-1', subject: 'Histoire-Géo',    period: 'Trimestre 1', note1: 15,   note2: undefined, exam: 16,   teacher: 'M. Moreau' },
  { id: 'sg6', studentId: 'stu-1', subject: 'Philosophie',     period: 'Trimestre 1', note1: 13,   note2: undefined, exam: undefined, teacher: 'M. Petit' },
  { id: 'sg7', studentId: 'stu-1', subject: 'SVT',             period: 'Trimestre 1', note1: 14,   note2: undefined, exam: undefined, teacher: 'Mme Leroy' },
];

@Injectable({ providedIn: 'root' })
export class GradeConfigService {
  private configSignal = signal<GradeWeightConfig>({ ...DEFAULT_CONFIG });
  readonly config = this.configSignal.asReadonly();

  private entries: SubjectGradeEntry[] = MOCK_ENTRIES;

  updateConfig(cfg: GradeWeightConfig): void {
    const sum = cfg.note1Weight + cfg.note2Weight + cfg.examWeight;
    if (sum !== 100) throw new Error('Les pourcentages doivent totaliser 100%');
    this.configSignal.set({ ...cfg });
  }

  /** Calcule la moyenne pondérée d'une entrée selon la config active */
  calcAverage(entry: SubjectGradeEntry): number | null {
    const cfg = this.configSignal();
    const parts: { value: number; weight: number }[] = [];

    if (entry.note1 !== undefined) parts.push({ value: entry.note1, weight: cfg.note1Weight });
    if (entry.note2 !== undefined) parts.push({ value: entry.note2, weight: cfg.note2Weight });
    if (entry.exam  !== undefined) parts.push({ value: entry.exam,  weight: cfg.examWeight });

    if (!parts.length) return null;

    // Recalcule les poids relatifs avec les notes disponibles
    const totalWeight = parts.reduce((s, p) => s + p.weight, 0);
    const weighted = parts.reduce((s, p) => s + p.value * (p.weight / totalWeight), 0);
    return Math.round(weighted * 100) / 100;
  }

  getEntriesForStudent(studentId: string, period?: string): SubjectGradeEntry[] {
    return this.entries.filter(e =>
      e.studentId === studentId && (!period || e.period === period)
    );
  }

  getOrCreateEntry(studentId: string, subject: string, period: string, teacher: string): SubjectGradeEntry {
    let entry = this.entries.find(
      e => e.studentId === studentId && e.subject === subject && e.period === period
    );
    if (!entry) {
      entry = { id: `sg-${Date.now()}`, studentId, subject, period, teacher };
      this.entries.push(entry);
    }
    return entry;
  }

  updateEntry(id: string, field: 'note1' | 'note2' | 'exam', value: number | undefined): void {
    const entry = this.entries.find(e => e.id === id);
    if (entry) entry[field] = value;
  }

  getAvailableSubjects(): string[] {
    return [...new Set(this.entries.map(e => e.subject))];
  }

  getOverallAverage(studentId: string, period?: string): number {
    const entries = this.getEntriesForStudent(studentId, period);
    const avgs = entries.map(e => this.calcAverage(e)).filter((v): v is number => v !== null);
    if (!avgs.length) return 0;
    return Math.round((avgs.reduce((s, a) => s + a, 0) / avgs.length) * 100) / 100;
  }
}
