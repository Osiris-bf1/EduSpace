import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { AbsenceService } from '../../core/services/absence.service';
import { Absence } from '../../core/models/absence.model';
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
  showAddForm = false;
  newAbsence: Partial<Absence> = {};

  selectedAbsence: Absence | null = null;
  showConfirmModal = false;
  showJustifyForm = false;
  justificationComment = '';
  justificationFile: File | null = null;
  justificationFileName = '';

  constructor(public auth: AuthService, public absenceService: AbsenceService) {}

  ngOnInit() {
    this.absenceService.load().subscribe();
  }

  get targetStudentId(): string {
    const user = this.auth.currentUser();
    if (!user) return '';
    return user.role === 'parent' ? (user.childId ?? '') : user.id;
  }

  get absences(): Absence[] {
    return this.absenceService.getByStudent(this.targetStudentId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  get stats() {
    return this.absenceService.getStats(this.targetStudentId);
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

  addAbsence() {
    if (!this.newAbsence.date || !this.newAbsence.type) return;
    this.absenceService.add({
      studentId: this.targetStudentId,
      date: new Date(this.newAbsence.date),
      type: this.newAbsence.type as Absence['type'],
      status: 'pending',
      startTime: this.newAbsence.startTime,
      endTime: this.newAbsence.endTime,
      subject: this.newAbsence.subject,
      reason: this.newAbsence.reason,
    }).subscribe(() => {
      this.newAbsence = {};
      this.showAddForm = false;
    });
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

  validateJustification(id: string) {
    this.absenceService.validateJustification(id).subscribe();
  }

  rejectJustification(id: string) {
    this.absenceService.rejectJustification(id).subscribe();
  }

  formatDate(d: Date | string): string {
    return new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  }
}
