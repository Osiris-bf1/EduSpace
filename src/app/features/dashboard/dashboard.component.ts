import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { GradeService } from '../../core/services/grade.service';
import { AbsenceService } from '../../core/services/absence.service';
import { PaymentService } from '../../core/services/payment.service';
import { MessageService } from '../../core/services/message.service';
import { ScheduleService } from '../../core/services/schedule.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  constructor(
    public auth: AuthService,
    public gradeService: GradeService,
    public absenceService: AbsenceService,
    public paymentService: PaymentService,
    public messageService: MessageService,
    public scheduleService: ScheduleService,
  ) {}

  ngOnInit() {
    const user = this.auth.currentUser();
    if (!user) return;
    const studentId = user.role === 'parent' ? (user.childId ?? '') : user.id;
    const cls = user.class ?? '';

    forkJoin([
      this.gradeService.load(studentId),
      this.absenceService.load(studentId),
      this.paymentService.load(studentId),
      this.messageService.load(),
      this.scheduleService.load(cls),
    ]).subscribe();

    if (user.role === 'admin') {
      this.auth.loadUsers().subscribe();
    }
  }

  get targetStudentId(): string {
    const user = this.auth.currentUser();
    if (!user) return '';
    return user.role === 'parent' ? (user.childId ?? '') : user.id;
  }

  get overallAvg(): number {
    return this.gradeService.getOverallAverage(this.targetStudentId);
  }

  get absenceStats() {
    return this.absenceService.getStats(this.targetStudentId);
  }

  get paymentStats() {
    return this.paymentService.getStats(this.targetStudentId);
  }

  get unreadMessages(): number {
    const user = this.auth.currentUser();
    return user ? this.messageService.getUnreadCount(user.id) : 0;
  }

  get todaySchedule() {
    const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const today = days[new Date().getDay()];
    const user = this.auth.currentUser();
    const cls = user?.class ?? '';
    return this.scheduleService.getSchedule(cls).filter(s => s.day === today);
  }

  get recentMessages() {
    const user = this.auth.currentUser();
    if (!user) return [];
    return this.messageService.getForUser(user.id).slice(0, 3);
  }

  get recentGrades() {
    return this.gradeService.getByStudent(this.targetStudentId).slice(0, 4);
  }

  get adminStats() {
    return {
      students: this.auth.getStudents().length,
      totalPayments: this.paymentService.getAll().length,
      pendingAbsences: this.absenceService.getAll().filter(a => a.status === 'pending').length,
      totalMessages: this.messageService.getAll().length,
    };
  }

  get gradeColor(): string {
    const avg = this.overallAvg;
    if (avg >= 16) return 'text-emerald-600';
    if (avg >= 12) return 'text-blue-600';
    if (avg >= 10) return 'text-amber-600';
    return 'text-red-600';
  }

  get today(): string {
    return new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  adminLinks = [
    { label: 'Emploi du temps', icon: '📅', route: '/app/schedule' },
    { label: 'Notes',           icon: '📊', route: '/app/grades' },
    { label: 'Absences',        icon: '📋', route: '/app/absences' },
    { label: 'Bibliothèque',    icon: '📚', route: '/app/library' },
    { label: 'Paiements',       icon: '💳', route: '/app/payments' },
    { label: 'Utilisateurs',    icon: '👥', route: '/app/admin/users' },
  ];

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  }
}
