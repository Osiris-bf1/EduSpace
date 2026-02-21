import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { GradeConfigService } from '../../core/services/grade-config.service';
import { GradeWeightConfig, SubjectGradeEntry } from '../../core/models/grade-config.model';

type AdminTab = 'saisie' | 'config';

@Component({
  selector: 'app-grades',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './grades.component.html',
  styleUrl: './grades.component.css',
})
export class GradesComponent {
  activeTab = signal<AdminTab>('saisie');
  selectedStudentId = 'stu-1';
  selectedPeriod = 'Trimestre 1';

  configEdit!: GradeWeightConfig;
  configSaved = signal(false);
  configError = signal('');

  readonly periods = ['Trimestre 1', 'Trimestre 2', 'Trimestre 3'];
  readonly SUBJECTS = [
    'Mathématiques', 'Français', 'Anglais', 'Physique-Chimie',
    'Histoire-Géo', 'Philosophie', 'SVT',
  ];

  constructor(public auth: AuthService, public gradeConfigService: GradeConfigService) {
    this.configEdit = { ...this.gradeConfigService.config() };
  }

  // ---- Student / Parent view ----

  get targetStudentId(): string {
    const user = this.auth.currentUser();
    if (!user) return '';
    return user.role === 'parent' ? (user.childId ?? '') : user.id;
  }

  get studentEntries(): SubjectGradeEntry[] {
    return this.gradeConfigService.getEntriesForStudent(this.targetStudentId, this.selectedPeriod);
  }

  get overallAverage(): number {
    return this.gradeConfigService.getOverallAverage(this.targetStudentId, this.selectedPeriod);
  }

  calcAvg(entry: SubjectGradeEntry): number | null {
    return this.gradeConfigService.calcAverage(entry);
  }

  gradeColorHex(val: number | null): string {
    if (val === null) return '#94a3b8';
    if (val >= 16) return '#059669';
    if (val >= 12) return '#2563eb';
    if (val >= 10) return '#d97706';
    return '#dc2626';
  }

  gradeLabel(val: number | null): string {
    if (val === null) return '';
    if (val >= 16) return 'excellent';
    if (val >= 12) return 'good';
    if (val >= 10) return 'average';
    return 'bad';
  }

  // ---- Admin grade entry ----

  get adminEntries(): SubjectGradeEntry[] {
    return this.SUBJECTS.map(subject =>
      this.gradeConfigService.getOrCreateEntry(
        this.selectedStudentId, subject, this.selectedPeriod, ''
      )
    );
  }

  updateNote(entry: SubjectGradeEntry, field: 'note1' | 'note2' | 'exam', value: string) {
    const num = value === '' ? undefined : parseFloat(value);
    if (num !== undefined && (isNaN(num) || num < 0 || num > 20)) return;
    this.gradeConfigService.updateEntry(entry.id, field, num);
  }

  get adminOverallAverage(): number {
    return this.gradeConfigService.getOverallAverage(this.selectedStudentId, this.selectedPeriod);
  }

  get availableStudents() {
    return this.auth.getStudents();
  }

  // ---- Config ----

  saveConfig() {
    this.configError.set('');
    const sum = Number(this.configEdit.note1Weight || 0)
              + Number(this.configEdit.note2Weight || 0)
              + Number(this.configEdit.examWeight || 0);
    if (sum !== 100) {
      this.configError.set(`La somme doit être 100% (actuellement ${sum}%)`);
      return;
    }
    try {
      this.gradeConfigService.updateConfig({ ...this.configEdit });
      this.configSaved.set(true);
      setTimeout(() => this.configSaved.set(false), 2500);
    } catch (e: any) {
      this.configError.set(e.message);
    }
  }

  resetConfig() {
    this.configEdit = { ...this.gradeConfigService.config() };
    this.configError.set('');
  }

  get configSum(): number {
    return Number(this.configEdit.note1Weight || 0)
         + Number(this.configEdit.note2Weight || 0)
         + Number(this.configEdit.examWeight || 0);
  }
}
