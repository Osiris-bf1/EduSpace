import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { SubjectService } from '../../../core/services/subject.service';
import { Subject } from '../../../core/models/subject.model';
import { User } from '../../../core/models/user.model';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';

@Component({
  selector: 'app-admin-subjects',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, ModalComponent],
  templateUrl: './subjects.component.html',
  styleUrl: './subjects.component.css',
})
export class AdminSubjectsComponent implements OnInit {

  // ── Create modal ─────────────────────────────────────────────────────────
  showCreateModal = false;
  newName = '';
  newCoefficient = 1;
  newTeacherId = '';
  newClassInput = '';
  newClassNames: string[] = [];

  // ── Edit coefficient modal ────────────────────────────────────────────────
  showCoefModal = false;
  coefSubject: Subject | null = null;
  editCoefficient = 1;

  // ── Assign teacher modal ──────────────────────────────────────────────────
  showTeacherModal = false;
  teacherSubject: Subject | null = null;
  editTeacherId = '';

  // ── Assign classes modal ──────────────────────────────────────────────────
  showClassesModal = false;
  classesSubject: Subject | null = null;
  editClassNames: string[] = [];
  editClassInput = '';

  constructor(public auth: AuthService, public subjectService: SubjectService) {}

  ngOnInit() {
    this.subjectService.load().subscribe();
    this.auth.loadUsers().subscribe();
  }

  get subjects(): Subject[] {
    return this.subjectService.getAll();
  }

  get teachers(): User[] {
    return this.auth.getAllUsers().filter(u => u.role === 'admin');
  }

  getTeacherName(teacherId?: string): string {
    if (!teacherId) return '—';
    const t = this.auth.getAllUsers().find(u => u.id === teacherId);
    return t ? `${t.firstName} ${t.lastName}` : '—';
  }

  // ── Create ────────────────────────────────────────────────────────────────

  addNewClass() {
    const cls = this.newClassInput.trim();
    if (cls && !this.newClassNames.includes(cls)) {
      this.newClassNames = [...this.newClassNames, cls];
    }
    this.newClassInput = '';
  }

  removeNewClass(cls: string) {
    this.newClassNames = this.newClassNames.filter(c => c !== cls);
  }

  closeCreateModal() {
    this.showCreateModal = false;
    this.newName = '';
    this.newCoefficient = 1;
    this.newTeacherId = '';
    this.newClassInput = '';
    this.newClassNames = [];
  }

  createSubject() {
    if (!this.newName.trim()) return;
    this.subjectService.create({
      name:       this.newName.trim(),
      coefficient: this.newCoefficient,
      teacherId:  this.newTeacherId || undefined,
      classNames: this.newClassNames,
    }).subscribe(() => this.closeCreateModal());
  }

  // ── Edit coefficient ─────────────────────────────────────────────────────

  openCoefModal(subject: Subject) {
    this.coefSubject = subject;
    this.editCoefficient = subject.coefficient;
    this.showCoefModal = true;
  }

  closeCoefModal() {
    this.coefSubject = null;
    this.showCoefModal = false;
  }

  saveCoefficient() {
    if (!this.coefSubject || this.editCoefficient <= 0) return;
    this.subjectService.updateCoefficient(this.coefSubject.id, this.editCoefficient)
      .subscribe(() => this.closeCoefModal());
  }

  // ── Assign teacher ────────────────────────────────────────────────────────

  openTeacherModal(subject: Subject) {
    this.teacherSubject = subject;
    this.editTeacherId = subject.teacherId ?? '';
    this.showTeacherModal = true;
  }

  closeTeacherModal() {
    this.teacherSubject = null;
    this.showTeacherModal = false;
  }

  saveTeacher() {
    if (!this.teacherSubject || !this.editTeacherId) return;
    this.subjectService.assignTeacher(this.teacherSubject.id, this.editTeacherId)
      .subscribe(() => this.closeTeacherModal());
  }

  // ── Assign classes ────────────────────────────────────────────────────────

  openClassesModal(subject: Subject) {
    this.classesSubject = subject;
    this.editClassNames = [...subject.classNames];
    this.editClassInput = '';
    this.showClassesModal = true;
  }

  addEditClass() {
    const cls = this.editClassInput.trim();
    if (cls && !this.editClassNames.includes(cls)) {
      this.editClassNames = [...this.editClassNames, cls];
    }
    this.editClassInput = '';
  }

  removeEditClass(cls: string) {
    this.editClassNames = this.editClassNames.filter(c => c !== cls);
  }

  closeClassesModal() {
    this.classesSubject = null;
    this.editClassNames = [];
    this.editClassInput = '';
    this.showClassesModal = false;
  }

  saveClasses() {
    if (!this.classesSubject) return;
    this.subjectService.assignClasses(this.classesSubject.id, this.editClassNames)
      .subscribe(() => this.closeClassesModal());
  }
}
