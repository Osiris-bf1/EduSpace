import { Injectable } from '@angular/core';
import { Absence } from '../models/absence.model';

const MOCK_ABSENCES: Absence[] = [
  { id: 'a1', studentId: 'stu-1', date: new Date('2024-10-02'), startTime: '08:00', endTime: '10:00', subject: 'Mathématiques', type: 'absence', status: 'justified', reason: 'Rendez-vous médical', teacher: 'M. Dupont' },
  { id: 'a2', studentId: 'stu-1', date: new Date('2024-10-15'), startTime: '14:00', endTime: '14:15', subject: 'Anglais', type: 'retard', status: 'unjustified', teacher: 'Mme Smith' },
  { id: 'a3', studentId: 'stu-1', date: new Date('2024-11-05'), startTime: '08:00', endTime: '16:00', subject: undefined, type: 'absence', status: 'justified', reason: 'Maladie', teacher: undefined },
  { id: 'a4', studentId: 'stu-1', date: new Date('2024-11-20'), startTime: '10:15', endTime: '10:30', subject: 'SVT', type: 'retard', status: 'pending', teacher: 'Mme Leroy' },
  { id: 'a5', studentId: 'stu-1', date: new Date('2024-12-03'), startTime: '08:00', endTime: '12:00', subject: undefined, type: 'absence', status: 'unjustified', teacher: undefined },
];

@Injectable({ providedIn: 'root' })
export class AbsenceService {
  getByStudent(studentId: string): Absence[] {
    return MOCK_ABSENCES.filter(a => a.studentId === studentId);
  }

  getAll(): Absence[] {
    return MOCK_ABSENCES;
  }

  getStats(studentId: string) {
    const absences = this.getByStudent(studentId);
    return {
      total: absences.length,
      justified: absences.filter(a => a.status === 'justified').length,
      unjustified: absences.filter(a => a.status === 'unjustified').length,
      pending: absences.filter(a => a.status === 'pending').length,
      absences: absences.filter(a => a.type === 'absence').length,
      retards: absences.filter(a => a.type === 'retard').length,
    };
  }

  update(id: string, status: Absence['status'], reason?: string): void {
    const a = MOCK_ABSENCES.find(a => a.id === id);
    if (a) { a.status = status; if (reason) a.reason = reason; }
  }

  add(absence: Omit<Absence, 'id'>): Absence {
    const newAbsence = { ...absence, id: `a-${Date.now()}` };
    MOCK_ABSENCES.push(newAbsence);
    return newAbsence;
  }
}
