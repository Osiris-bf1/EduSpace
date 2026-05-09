import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { GradeConfigService } from '../../core/services/grade-config.service';
import { GradeWeightConfig, SubjectGradeEntry } from '../../core/models/grade-config.model';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';

type AdminTab = 'saisie' | 'config';

@Component({
  selector: 'app-grades',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent],
  templateUrl: './grades.component.html',
  styleUrl: './grades.component.css',
})
export class GradesComponent implements OnInit {
  activeTab = signal<AdminTab>('saisie');

  configEdit!: GradeWeightConfig;
  configSaved = signal(false);
  configError = signal('');

  readonly periods = ['Trimestre 1', 'Trimestre 2', 'Trimestre 3'];
  readonly SUBJECTS = [
    'Mathématiques', 'Français', 'Anglais', 'Physique-Chimie',
    'Histoire-Géo', 'Philosophie', 'SVT',
  ];

  // Use getter/setter so ngModel changes trigger a reload
  private _selectedStudentId = '';
  private _selectedPeriod = 'Trimestre 1';

  get selectedStudentId(): string { return this._selectedStudentId; }
  set selectedStudentId(v: string) {
    this._selectedStudentId = v;
    if (this.auth.hasRole('admin')) this.loadAdminEntries();
  }

  get selectedPeriod(): string { return this._selectedPeriod; }
  set selectedPeriod(v: string) {
    this._selectedPeriod = v;
    this.loadStudentEntries();
    if (this.auth.hasRole('admin')) this.loadAdminEntries();
  }

  constructor(public auth: AuthService, public gradeConfigService: GradeConfigService) {
    this.configEdit = { ...this.gradeConfigService.config() };
  }

  ngOnInit() {
    this.gradeConfigService.loadConfig().subscribe(() => {
      this.configEdit = { ...this.gradeConfigService.config() };
    });
    this.loadStudentEntries();

    if (this.auth.hasRole('admin')) {
      this.auth.loadUsers().subscribe(() => {
        const students = this.auth.getStudents();
        if (students.length && !this._selectedStudentId) {
          this._selectedStudentId = students[0].id;
          this.loadAdminEntries();
        }
      });
    }
  }

  private loadStudentEntries() {
    const studentId = this.targetStudentId;
    if (!studentId) return;
    this.gradeConfigService.loadEntries(studentId, this._selectedPeriod).subscribe();
  }

  private loadAdminEntries() {
    if (!this._selectedStudentId) return;
    this.gradeConfigService.loadAndEnsureEntries(
      this._selectedStudentId, this._selectedPeriod, this.SUBJECTS
    ).subscribe();
  }

  // ── Vue élève / parent ───────────────────────────────────────────────────

  get targetStudentId(): string {
    const user = this.auth.currentUser();
    if (!user) return '';
    return user.role === 'parent' ? (user.childId ?? '') : user.id;
  }

  get studentEntries(): SubjectGradeEntry[] {
    return this.gradeConfigService.getEntriesForStudent(this.targetStudentId, this._selectedPeriod);
  }

  get overallAverage(): number {
    return this.gradeConfigService.getOverallAverage(this.targetStudentId, this._selectedPeriod);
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

  // ── Saisie admin ─────────────────────────────────────────────────────────

  get adminEntries(): SubjectGradeEntry[] {
    return this.SUBJECTS.map(subject =>
      this.gradeConfigService.getEntryForSubject(
        this._selectedStudentId, subject, this._selectedPeriod
      ) ?? { id: '', studentId: this._selectedStudentId, subject, period: this._selectedPeriod, teacher: '' }
    );
  }

  updateNote(entry: SubjectGradeEntry, field: 'note1' | 'note2' | 'exam', value: string) {
    const num = value === '' ? undefined : parseFloat(value);
    if (num !== undefined && (isNaN(num) || num < 0 || num > 20)) return;
    if (!entry.id) return; // entry not yet created by the server
    this.gradeConfigService.updateEntry(entry.id, field, num).subscribe();
  }

  get adminOverallAverage(): number {
    return this.gradeConfigService.getOverallAverage(this._selectedStudentId, this._selectedPeriod);
  }

  get availableStudents() {
    return this.auth.getStudents();
  }

  // ── Config ───────────────────────────────────────────────────────────────

  saveConfig() {
    this.configError.set('');
    const sum = Number(this.configEdit.note1Weight || 0)
              + Number(this.configEdit.note2Weight || 0)
              + Number(this.configEdit.examWeight  || 0);
    if (sum !== 100) {
      this.configError.set(`La somme doit être 100% (actuellement ${sum}%)`);
      return;
    }
    this.gradeConfigService.updateConfig({ ...this.configEdit }).subscribe({
      next: () => {
        this.configSaved.set(true);
        setTimeout(() => this.configSaved.set(false), 2500);
      },
      error: () => this.configError.set('Erreur lors de la sauvegarde.'),
    });
  }

  resetConfig() {
    this.configEdit = { ...this.gradeConfigService.config() };
    this.configError.set('');
  }

  get configSum(): number {
    return Number(this.configEdit.note1Weight || 0)
         + Number(this.configEdit.note2Weight || 0)
         + Number(this.configEdit.examWeight  || 0);
  }
}
