import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { GradeConfigService } from '../../core/services/grade-config.service';
import { SubjectService } from '../../core/services/subject.service';
import { BulletinService } from '../../core/services/bulletin.service';
import { BulletinPdfRequest, BulletinSubjectRequest } from '../../core/models/bulletin.model';
import { GradeWeightConfig, SubjectGradeEntry } from '../../core/models/grade-config.model';
import { Subject } from '../../core/models/subject.model';
import { User } from '../../core/models/user.model';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';

type AdminTab = 'saisie' | 'matieres' | 'config';

@Component({
  selector: 'app-grades',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, ModalComponent],
  templateUrl: './grades.component.html',
  styleUrl: './grades.component.css',
})
export class GradesComponent implements OnInit {
  activeTab = signal<AdminTab>('saisie');

  configEdit!: GradeWeightConfig;
  configSaved = signal(false);
  configError = signal('');

  readonly periods = ['Trimestre 1', 'Trimestre 2', 'Trimestre 3'];

  // Use getter/setter so ngModel changes trigger a reload
  private _selectedStudentId = '';
  private _selectedPeriod = 'Trimestre 1';

  get selectedStudentId(): string { return this._selectedStudentId; }
  set selectedStudentId(v: string) {
    this._selectedStudentId = v;
    if (this.auth.hasRole('admin')) this.loadAdminEntries();
    if (this.auth.hasRole('teacher')) this.loadTeacherEntries();
  }

  get selectedPeriod(): string { return this._selectedPeriod; }
  set selectedPeriod(v: string) {
    this._selectedPeriod = v;
    this.loadStudentEntries();
    if (this.auth.hasRole('admin')) this.loadAdminEntries();
    if (this.auth.hasRole('teacher')) this.loadTeacherEntries();
  }

  constructor(
    public auth: AuthService,
    public gradeConfigService: GradeConfigService,
    public subjectService: SubjectService,
    private bulletinService: BulletinService,
  ) {
    this.configEdit = { ...this.gradeConfigService.config() };
  }

  ngOnInit() {
    this.gradeConfigService.loadConfig().subscribe(() => {
      this.configEdit = { ...this.gradeConfigService.config() };
    });
    this.loadStudentEntries();

    if (this.auth.hasRole('admin')) {
      this.subjectService.load().subscribe();
      this.auth.loadUsers().subscribe(() => {
        const students = this.auth.getStudents();
        if (students.length && !this._selectedStudentId) {
          this._selectedStudentId = students[0].id;
          this.loadAdminEntries();
        }
      });
    }

    if (this.auth.hasRole('teacher')) {
      this.gradeConfigService.loadConfig().subscribe(() => {
        this.configEdit = { ...this.gradeConfigService.config() };
      });
      this.auth.loadUsers().subscribe(() => {
        const students = this.auth.getStudents();
        if (students.length && !this._selectedStudentId) {
          this._selectedStudentId = students[0].id;
          this.loadTeacherEntries();
        }
      });
    }
  }

  private loadStudentEntries() {
    const studentId = this.targetStudentId;
    if (!studentId) return;
    this.gradeConfigService.loadEntries(studentId, this._selectedPeriod).subscribe();
  }

  private loadTeacherEntries() {
    if (!this._selectedStudentId) return;
    this.gradeConfigService.loadEntries(this._selectedStudentId, this._selectedPeriod).subscribe();
  }

  get teacherEntries(): SubjectGradeEntry[] {
    return this.gradeConfigService.getEntriesForStudent(this._selectedStudentId, this._selectedPeriod);
  }

  get teacherOverallAverage(): number {
    return this.gradeConfigService.getOverallAverage(this._selectedStudentId, this._selectedPeriod);
  }

  private loadAdminEntries() {
    if (!this._selectedStudentId) return;
    const subjects = this.subjectService.getAll().map(s => s.name);
    this.gradeConfigService.loadAndEnsureEntries(
      this._selectedStudentId, this._selectedPeriod, subjects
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
    return this.subjectService.getAll().map(s =>
      this.gradeConfigService.getEntryForSubject(
        this._selectedStudentId, s.name, this._selectedPeriod
      ) ?? { id: '', studentId: this._selectedStudentId, subject: s.name, period: this._selectedPeriod, teacher: '' }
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

  // ── Matières ─────────────────────────────────────────────────────────────

  get subjects(): Subject[] { return this.subjectService.getAll(); }

  get teachers(): User[] { return this.auth.getAllUsers().filter(u => u.role === 'admin'); }

  get availableClasses(): string[] {
    const classes = this.auth.getAllUsers()
      .filter(u => u.role === 'student' && u.class)
      .map(u => u.class!);
    return [...new Set(classes)].sort();
  }

  getTeacherName(teacherId?: string): string {
    if (!teacherId) return '—';
    const t = this.auth.getAllUsers().find(u => u.id === teacherId);
    return t ? `${t.firstName} ${t.lastName}` : '—';
  }

  // Create modal
  showCreateModal = false;
  newName = '';
  newCoefficient = 1;
  newTeacherId = '';
  newClassNames: string[] = [];

  addNewClass(event: Event) {
    const cls = (event.target as HTMLSelectElement).value;
    if (cls && !this.newClassNames.includes(cls)) this.newClassNames = [...this.newClassNames, cls];
    (event.target as HTMLSelectElement).value = '';
  }
  removeNewClass(cls: string) { this.newClassNames = this.newClassNames.filter(c => c !== cls); }
  closeCreateModal() {
    this.showCreateModal = false;
    this.newName = ''; this.newCoefficient = 1; this.newTeacherId = '';
    this.newClassNames = [];
  }
  createSubject() {
    if (!this.newName.trim()) return;
    this.subjectService.create({
      name: this.newName.trim(), coefficient: this.newCoefficient,
      teacherId: this.newTeacherId || undefined, classNames: this.newClassNames,
    }).subscribe(() => this.closeCreateModal());
  }

  // Coefficient modal
  showCoefModal = false;
  coefSubject: Subject | null = null;
  editCoefficient = 1;

  openCoefModal(subject: Subject) { this.coefSubject = subject; this.editCoefficient = subject.coefficient; this.showCoefModal = true; }
  closeCoefModal() { this.coefSubject = null; this.showCoefModal = false; }
  saveCoefficient() {
    if (!this.coefSubject || this.editCoefficient <= 0) return;
    this.subjectService.updateCoefficient(this.coefSubject.id, this.editCoefficient).subscribe(() => this.closeCoefModal());
  }

  // Teacher modal
  showTeacherModal = false;
  teacherSubject: Subject | null = null;
  editTeacherId = '';

  openTeacherModal(subject: Subject) { this.teacherSubject = subject; this.editTeacherId = subject.teacherId ?? ''; this.showTeacherModal = true; }
  closeTeacherModal() { this.teacherSubject = null; this.showTeacherModal = false; }
  saveTeacher() {
    if (!this.teacherSubject || !this.editTeacherId) return;
    this.subjectService.assignTeacher(this.teacherSubject.id, this.editTeacherId).subscribe(() => this.closeTeacherModal());
  }

  // Classes modal
  showClassesModal = false;
  classesSubject: Subject | null = null;
  editClassNames: string[] = [];

  openClassesModal(subject: Subject) { this.classesSubject = subject; this.editClassNames = [...subject.classNames]; this.showClassesModal = true; }
  addEditClass(event: Event) {
    const cls = (event.target as HTMLSelectElement).value;
    if (cls && !this.editClassNames.includes(cls)) this.editClassNames = [...this.editClassNames, cls];
    (event.target as HTMLSelectElement).value = '';
  }
  removeEditClass(cls: string) { this.editClassNames = this.editClassNames.filter(c => c !== cls); }
  closeClassesModal() { this.classesSubject = null; this.editClassNames = []; this.showClassesModal = false; }
  saveClasses() {
    if (!this.classesSubject) return;
    this.subjectService.assignClasses(this.classesSubject.id, this.editClassNames).subscribe(() => this.closeClassesModal());
  }

  // ── Bulletin ─────────────────────────────────────────────────────────────

  showBulletinModal = false;
  bulletinSchoolYear = '';
  bulletinRank = 0;
  bulletinTotalStudents = 0;
  bulletinDownloading = signal(false);
  bulletinError = '';

  readonly availableSchoolYears = ['2023-2024', '2024-2025', '2025-2026', '2026-2027'];

  private get currentSchoolYear(): string {
    const now = new Date();
    const y = now.getFullYear();
    return now.getMonth() >= 8 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
  }

  get selectedStudentName(): string {
    const s = this.availableStudents.find(s => s.id === this._selectedStudentId);
    return s ? `${s.firstName} ${s.lastName}` : '';
  }

  get periodCode(): string {
    const map: Record<string, string> = {
      'Trimestre 1': 'T1', 'Trimestre 2': 'T2', 'Trimestre 3': 'T3',
    };
    return map[this._selectedPeriod] ?? this._selectedPeriod;
  }

  openBulletinModal() {
    const student = this.availableStudents.find(s => s.id === this._selectedStudentId);
    this.bulletinSchoolYear = this.currentSchoolYear;
    this.bulletinRank = 0;
    this.bulletinTotalStudents = student?.class
      ? this.auth.getAllUsers().filter(u => u.role === 'student' && u.class === student.class).length
      : this.availableStudents.length;
    this.bulletinError = '';
    this.showBulletinModal = true;
  }

  closeBulletinModal() {
    this.showBulletinModal = false;
    this.bulletinError = '';
  }

  private buildBulletinRequest(student: { firstName: string; lastName: string; class?: string }): BulletinPdfRequest {
    const cfg = this.gradeConfigService.config();
    const coef1 = Math.max(1, Math.round(cfg.note1Weight / 10));
    const coef2 = Math.max(1, Math.round(cfg.note2Weight / 10));
    const coefEx = Math.max(1, Math.round(cfg.examWeight / 10));

    const subjects: BulletinSubjectRequest[] = this.adminEntries.map(entry => {
      const subjectInfo = this.subjectService.getAll().find(s => s.name === entry.subject);
      const teacherName = subjectInfo?.teacherName
        ?? this.getTeacherName(subjectInfo?.teacherId);

      const grades = [];
      if (entry.note1 !== undefined)
        grades.push({ type: 'Devoir',  description: cfg.note1Label, value: entry.note1, maxValue: 20, coefficient: coef1 });
      if (entry.note2 !== undefined)
        grades.push({ type: 'Devoir',  description: cfg.note2Label, value: entry.note2, maxValue: 20, coefficient: coef2 });
      if (entry.exam  !== undefined)
        grades.push({ type: 'Examen', description: cfg.examLabel,  value: entry.exam,  maxValue: 20, coefficient: coefEx });

      return {
        name:        entry.subject,
        coefficient: subjectInfo?.coefficient ?? 1,
        teacher:     teacherName,
        grades,
      };
    });

    return {
      studentName:    `${student.firstName} ${student.lastName}`,
      schoolClass:    student.class ?? '',
      period:         this.periodCode,
      schoolYear:     this.bulletinSchoolYear,
      rank:           this.bulletinRank,
      totalStudents:  this.bulletinTotalStudents,
      subjects,
    };
  }

  generateBulletin() {
    const student = this.availableStudents.find(s => s.id === this._selectedStudentId);
    if (!student) return;

    this.bulletinDownloading.set(true);
    this.bulletinError = '';

    const request = this.buildBulletinRequest(student);

    this.bulletinService.downloadPdf(request).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `bulletin_${student.firstName}_${student.lastName}_${this.periodCode}_${this.bulletinSchoolYear}.pdf`
          .replace(/\s+/g, '_');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        this.bulletinDownloading.set(false);
        this.closeBulletinModal();
      },
      error: () => {
        this.bulletinDownloading.set(false);
        this.bulletinError = 'Erreur lors de la génération. Veuillez réessayer.';
      },
    });
  }
}
