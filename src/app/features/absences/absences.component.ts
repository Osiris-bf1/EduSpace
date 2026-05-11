import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { AbsenceService } from '../../core/services/absence.service';
import { Absence } from '../../core/models/absence.model';
import { User } from '../../core/models/user.model';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';

@Component({
  selector: 'app-absences',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, ModalComponent],
  templateUrl: './absences.component.html',
  styleUrl: './absences.component.css',
})
export class AbsencesComponent implements OnInit {
  showAddModal = false;
  newAbsence: Partial<Absence> = {};
  selectedStudentId = '';

  selectedAbsence: Absence | null = null;
  showConfirmModal = false;
  showJustifyForm = false;
  justificationComment = '';
  justificationFile: File | null = null;
  justificationFileName = '';

  showJustificationModal = false;
  justificationAbsence: Absence | null = null;
  adminReviewComment = '';

  constructor(public auth: AuthService, public absenceService: AbsenceService) {}

  ngOnInit() {
    if (this.auth.hasRole('admin')) {
      this.auth.loadUsers().subscribe();
    }
    this.absenceService.load().subscribe();
  }

  get targetStudentId(): string {
    const user = this.auth.currentUser();
    if (!user) return '';
    return user.role === 'parent' ? (user.childId ?? '') : user.id;
  }

  get students(): User[] {
    return this.auth.getStudents();
  }

  get absences(): Absence[] {
    const list = this.auth.hasRole('admin')
      ? this.absenceService.getAll()
      : this.absenceService.getByStudent(this.targetStudentId);
    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  get stats() {
    if (this.auth.hasRole('admin')) {
      const all = this.absenceService.getAll();
      return {
        total: all.length,
        justified: all.filter(a => a.status === 'justified').length,
        unjustified: all.filter(a => a.status === 'unjustified').length,
        pending: all.filter(a => a.status === 'pending').length,
        absences: all.filter(a => a.type === 'absence').length,
        retards: all.filter(a => a.type === 'retard').length,
      };
    }
    return this.absenceService.getStats(this.targetStudentId);
  }

  getStudentName(studentId: string): string {
    const student = this.auth.getAllUsers().find(u => u.id === studentId);
    return student ? `${student.firstName} ${student.lastName}` : '';
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = { justified: 'Justifiée', unjustified: 'Non justifiée', pending: 'En attente' };
    return map[status] ?? status;
  }

  statusBadge(status: string): string {
    const map: Record<string, string> = { justified: 'badge-success', unjustified: 'badge-danger', pending: 'badge-warning' };
    return map[status] ?? 'badge-info';
  }

  typeLabel(type: string): string {
    return type === 'absence' ? 'Absence' : 'Retard';
  }

  justify(id: string, reason: string) {
    this.absenceService.update(id, 'justified', reason).subscribe();
  }

  refuse(id: string) {
    this.absenceService.update(id, 'unjustified').subscribe();
  }

  closeAddModal() {
    this.showAddModal = false;
    this.newAbsence = {};
    this.selectedStudentId = '';
  }

  addAbsence() {
    if (!this.newAbsence.date || !this.newAbsence.type) return;
    const studentId = this.auth.hasRole('admin') ? this.selectedStudentId : this.targetStudentId;
    if (!studentId) return;
    this.absenceService.add({
      studentId,
      date: new Date(this.newAbsence.date),
      type: this.newAbsence.type as Absence['type'],
      status: 'pending',
      startTime: this.newAbsence.startTime,
      endTime: this.newAbsence.endTime,
      subject: this.newAbsence.subject,
      reason: this.newAbsence.reason,
    }).subscribe(() => this.closeAddModal());
  }

  canJustify(absence: Absence): boolean {
    if (absence.status === 'justified') return false;
    if (absence.justificationRequested) return false;
    return this.auth.hasRole('student') || this.auth.hasRole('admin');
  }

  openConfirmModal(absence: Absence) {
    if (!this.canJustify(absence)) return;
    this.selectedAbsence = absence;
    this.showConfirmModal = true;
    this.showJustifyForm = false;
  }

  openJustifyForm() {
    this.showConfirmModal = false;
    this.showJustifyForm = true;
    this.justificationComment = '';
    this.justificationFile = null;
    this.justificationFileName = '';
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) {
      this.justificationFile = input.files[0];
      this.justificationFileName = input.files[0].name;
    }
  }

  submitJustification() {
    if (!this.selectedAbsence) return;
    if (this.auth.hasRole('admin')) {
      this.absenceService.update(
        this.selectedAbsence.id, 'justified',
        this.justificationComment || 'Justifiée par l\'administration'
      ).subscribe(() => this.closeModals());
    } else {
      this.absenceService.submitJustification(
        this.selectedAbsence.id,
        this.justificationComment,
        this.justificationFile ?? undefined
      ).subscribe(() => this.closeModals());
    }
  }

  closeModals() {
    this.selectedAbsence = null;
    this.showConfirmModal = false;
    this.showJustifyForm = false;
    this.justificationComment = '';
    this.justificationFile = null;
    this.justificationFileName = '';
  }

  openJustificationModal(absence: Absence) {
    this.justificationAbsence = absence;
    this.adminReviewComment = '';
    this.showJustificationModal = true;
  }

  closeJustificationModal() {
    this.justificationAbsence = null;
    this.adminReviewComment = '';
    this.showJustificationModal = false;
  }

  validateJustification(id: string) {
    this.absenceService.validateJustification(id, this.adminReviewComment || undefined)
      .subscribe(() => this.closeJustificationModal());
  }

  rejectJustification(id: string) {
    this.absenceService.rejectJustification(id, this.adminReviewComment || undefined)
      .subscribe(() => this.closeJustificationModal());
  }

  downloadJustificationFile(absence: Absence) {
    this.absenceService.downloadJustificationFile(absence.id).subscribe(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = absence.justificationFileName ?? 'justification';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  formatDate(d: Date | string): string {
    return new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  }
}
