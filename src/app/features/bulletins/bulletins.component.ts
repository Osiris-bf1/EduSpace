import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { BulletinService } from '../../core/services/bulletin.service';
import { SchoolClassService } from '../../core/services/school-class.service';
import { StudentBulletin } from '../../core/models/bulletin.model';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';

type StaffTab = 'classe' | 'eleve';

@Component({
  selector: 'app-bulletins',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent],
  templateUrl: './bulletins.component.html',
  styleUrl: './bulletins.component.css',
})
export class BulletinsComponent implements OnInit {
  readonly periods = ['T1', 'T2', 'T3'];
  readonly schoolYears = ['2023-2024', '2024-2025', '2025-2026'];

  activeTab = signal<StaffTab>('classe');
  selectedPeriod = 'T1';
  selectedClass = '';
  selectedSchoolYear = '2025-2026';
  selectedStudentId = '';
  downloadingId = signal<string | null>(null);

  constructor(
    public auth: AuthService,
    public bulletinService: BulletinService,
    private schoolClassService: SchoolClassService,
  ) {}

  ngOnInit() {
    if (this.auth.hasRole('admin', 'teacher')) {
      this.schoolClassService.load().subscribe(() => {
        const classes = this.schoolClassService.classes();
        if (classes.length) {
          this.selectedClass = classes[0];
          this.loadClassBulletin();
        }
      });
      this.auth.loadUsers().subscribe(() => {
        const students = this.auth.getStudents();
        if (students.length) this.selectedStudentId = students[0].id;
      });
    } else {
      this.loadStudentBulletin();
    }
  }

  get targetStudentId(): string {
    const user = this.auth.currentUser();
    if (!user) return '';
    return user.role === 'parent' ? (user.childId ?? '') : user.id;
  }

  get availableClasses(): string[] {
    return this.schoolClassService.classes();
  }

  get availableStudents() {
    return this.auth.getStudents();
  }

  onPeriodChange() {
    if (this.auth.hasRole('admin', 'teacher')) {
      this.loadClassBulletin();
    } else {
      this.loadStudentBulletin();
    }
  }

  loadClassBulletin() {
    if (!this.selectedClass) return;
    this.bulletinService.loadClass(this.selectedClass, this.selectedPeriod).subscribe();
  }

  loadStudentBulletin() {
    const id = this.targetStudentId;
    if (!id) return;
    this.bulletinService.loadStudent(id, this.selectedPeriod).subscribe();
  }

  downloadPdf(studentId: string, studentName: string) {
    const student = this.auth.getStudents().find(s => s.id === studentId);
    if (!student) return;
    this.downloadingId.set(studentId);
    const request = {
      studentName,
      schoolClass: student.class ?? '',
      period: this.selectedPeriod,
      schoolYear: this.selectedSchoolYear,
      rank: 0,
      totalStudents: this.auth.getStudents().filter(s => s.class === student.class).length,
      subjects: [],
    };
    this.bulletinService.downloadPdf(request).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `bulletin_${studentName}_${this.selectedPeriod}_${this.selectedSchoolYear}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        this.downloadingId.set(null);
      },
      error: () => this.downloadingId.set(null),
    });
  }

  downloadStudentPdf() {
    if (!this.selectedStudentId) return;
    const student = this.auth.getStudents().find(s => s.id === this.selectedStudentId);
    const name = student ? `${student.firstName}_${student.lastName}` : this.selectedStudentId;
    this.downloadPdf(this.selectedStudentId, name);
  }

  gradeColor(avg: number | null): string {
    if (avg === null) return '#94a3b8';
    if (avg >= 16) return '#059669';
    if (avg >= 12) return '#2563eb';
    if (avg >= 10) return '#d97706';
    return '#dc2626';
  }

  gradeLabel(avg: number | null): string {
    if (avg === null) return '';
    if (avg >= 16) return 'excellent';
    if (avg >= 12) return 'good';
    if (avg >= 10) return 'average';
    return 'bad';
  }

  classStudentCount(): number {
    return this.bulletinService.classBulletin()?.students.length ?? 0;
  }

  classAverage(): number {
    const students = this.bulletinService.classBulletin()?.students ?? [];
    if (!students.length) return 0;
    const sum = students.reduce((s, st) => s + st.overallAverage, 0);
    return Math.round((sum / students.length) * 100) / 100;
  }
}