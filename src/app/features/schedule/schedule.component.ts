import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ScheduleService } from '../../core/services/schedule.service';
import { ScheduleSlot, DayOfWeek } from '../../core/models/schedule.model';

const DAYS: DayOfWeek[] = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];

@Component({
  selector: 'app-schedule',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './schedule.component.html',
  styleUrl: './schedule.component.css',
})
export class ScheduleComponent {
  readonly days = DAYS;
  readonly timeSlots = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00'];

  selectedClass = 'Terminale B';
  showAddForm = false;
  newSlot: Partial<ScheduleSlot> = {};

  /** Décalage de semaine : 0 = semaine courante, -1 = semaine précédente, etc. */
  weekOffset = signal(0);

  readonly COLORS = [
    '#6366f1','#ec4899','#f59e0b','#10b981','#3b82f6',
    '#14b8a6','#8b5cf6','#f97316','#f43f5e','#06b6d4',
  ];

  constructor(public auth: AuthService, public scheduleService: ScheduleService) {
    const user = auth.currentUser();
    if (user?.class) this.selectedClass = user.class;
  }

  /* ---- Navigation de semaine ---- */

  /** Lundi de la semaine courante + décalage */
  private get monday(): Date {
    const today = new Date();
    const dow = today.getDay(); // 0=dim
    const diffToMonday = dow === 0 ? -6 : 1 - dow;
    const mon = new Date(today);
    mon.setDate(today.getDate() + diffToMonday + this.weekOffset() * 7);
    mon.setHours(0, 0, 0, 0);
    return mon;
  }

  /** Dates de chaque jour (Lun→Ven) pour la semaine affichée */
  get weekDays(): { day: DayOfWeek; date: Date; isToday: boolean }[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return DAYS.map((day, i) => {
      const date = new Date(this.monday);
      date.setDate(this.monday.getDate() + i);
      return { day, date, isToday: date.getTime() === today.getTime() };
    });
  }

  get weekLabel(): string {
    const start = this.weekDays[0].date;
    const end   = this.weekDays[4].date;
    const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' };
    return `${start.toLocaleDateString('fr-FR', opts)} — ${end.toLocaleDateString('fr-FR', { ...opts, year: 'numeric' })}`;
  }

  get isCurrentWeek(): boolean {
    return this.weekOffset() === 0;
  }

  prevWeek()  { this.weekOffset.update(v => v - 1); }
  nextWeek()  { this.weekOffset.update(v => v + 1); }
  goToToday() { this.weekOffset.set(0); }

  /* ---- Données emploi du temps ---- */

  get schedule(): ScheduleSlot[] {
    return this.scheduleService.getSchedule(this.selectedClass);
  }

  getSlotsForDay(day: DayOfWeek): ScheduleSlot[] {
    return this.schedule.filter(s => s.day === day).sort((a, b) => a.startTime.localeCompare(b.startTime));
  }

  getSlotAt(day: DayOfWeek, time: string): ScheduleSlot | null {
    return this.schedule.find(s => s.day === day && s.startTime === time) ?? null;
  }

  getSlotHeight(slot: ScheduleSlot): number {
    const [sh, sm] = slot.startTime.split(':').map(Number);
    const [eh, em] = slot.endTime.split(':').map(Number);
    return (eh * 60 + em - sh * 60 - sm) / 60;
  }

  formatDayDate(date: Date): string {
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  }

  deleteSlot(id: string) { this.scheduleService.delete(id); }

  addSlot() {
    if (!this.newSlot.day || !this.newSlot.startTime || !this.newSlot.endTime || !this.newSlot.subject) return;
    this.scheduleService.add({
      day: this.newSlot.day as DayOfWeek,
      startTime: this.newSlot.startTime!,
      endTime:   this.newSlot.endTime!,
      subject:   this.newSlot.subject!,
      teacher:   this.newSlot.teacher ?? '',
      room:      this.newSlot.room ?? '',
      color:     this.newSlot.color ?? this.COLORS[0],
      class:     this.selectedClass,
    });
    this.newSlot = {};
    this.showAddForm = false;
  }

  get availableClasses(): string[] {
    return ['Terminale A','Terminale B','Terminale C','Première A','Première B'];
  }
}
