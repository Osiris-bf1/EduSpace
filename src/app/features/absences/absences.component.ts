import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { AbsenceService } from '../../core/services/absence.service';
import { Absence } from '../../core/models/absence.model';

@Component({
  selector: 'app-absences',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './absences.component.html',
  styleUrl: './absences.component.css',
})
export class AbsencesComponent {
  showAddForm = false;
  newAbsence: Partial<Absence> = {};

  constructor(public auth: AuthService, public absenceService: AbsenceService) {}

  get targetStudentId(): string {
    const user = this.auth.currentUser();
    if (!user) return '';
    return user.role === 'parent' ? (user.childId ?? '') : user.id;
  }

  get absences(): Absence[] {
    return this.absenceService.getByStudent(this.targetStudentId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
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
    this.absenceService.update(id, 'justified', reason);
  }

  addAbsence() {
    if (!this.newAbsence.date || !this.newAbsence.type) return;
    this.absenceService.add({
      studentId: this.targetStudentId,
      date: new Date(this.newAbsence.date),
      type: this.newAbsence.type as any,
      status: 'pending',
      startTime: this.newAbsence.startTime,
      endTime: this.newAbsence.endTime,
      subject: this.newAbsence.subject,
      reason: this.newAbsence.reason,
    });
    this.newAbsence = {};
    this.showAddForm = false;
  }

  formatDate(d: Date | string): string {
    return new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  }
}
