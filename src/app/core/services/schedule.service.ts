import { Injectable } from '@angular/core';
import { ScheduleSlot } from '../models/schedule.model';

const MOCK_SCHEDULE: ScheduleSlot[] = [
  { id: '1', day: 'Lundi', startTime: '08:00', endTime: '09:00', subject: 'Mathématiques', teacher: 'M. Dupont', room: 'Salle 101', color: '#6366f1', class: 'Terminale B' },
  { id: '2', day: 'Lundi', startTime: '09:00', endTime: '10:00', subject: 'Français', teacher: 'Mme Bernard', room: 'Salle 205', color: '#ec4899', class: 'Terminale B' },
  { id: '3', day: 'Lundi', startTime: '10:15', endTime: '11:15', subject: 'Histoire-Géo', teacher: 'M. Moreau', room: 'Salle 312', color: '#f59e0b', class: 'Terminale B' },
  { id: '4', day: 'Lundi', startTime: '11:15', endTime: '12:15', subject: 'Anglais', teacher: 'Mme Smith', room: 'Lab Langues', color: '#10b981', class: 'Terminale B' },
  { id: '5', day: 'Lundi', startTime: '14:00', endTime: '15:00', subject: 'Physique-Chimie', teacher: 'M. Rousseau', room: 'Labo 1', color: '#3b82f6', class: 'Terminale B' },
  { id: '6', day: 'Lundi', startTime: '15:00', endTime: '16:00', subject: 'SVT', teacher: 'Mme Leroy', room: 'Labo 2', color: '#14b8a6', class: 'Terminale B' },

  { id: '7', day: 'Mardi', startTime: '08:00', endTime: '09:00', subject: 'Philosophie', teacher: 'M. Petit', room: 'Salle 402', color: '#8b5cf6', class: 'Terminale B' },
  { id: '8', day: 'Mardi', startTime: '09:00', endTime: '10:00', subject: 'Mathématiques', teacher: 'M. Dupont', room: 'Salle 101', color: '#6366f1', class: 'Terminale B' },
  { id: '9', day: 'Mardi', startTime: '10:15', endTime: '12:15', subject: 'EPS', teacher: 'M. Garcia', room: 'Gymnase', color: '#f97316', class: 'Terminale B' },
  { id: '10', day: 'Mardi', startTime: '14:00', endTime: '15:00', subject: 'Anglais', teacher: 'Mme Smith', room: 'Lab Langues', color: '#10b981', class: 'Terminale B' },
  { id: '11', day: 'Mardi', startTime: '15:00', endTime: '16:00', subject: 'Français', teacher: 'Mme Bernard', room: 'Salle 205', color: '#ec4899', class: 'Terminale B' },

  { id: '12', day: 'Mercredi', startTime: '08:00', endTime: '09:00', subject: 'Histoire-Géo', teacher: 'M. Moreau', room: 'Salle 312', color: '#f59e0b', class: 'Terminale B' },
  { id: '13', day: 'Mercredi', startTime: '09:00', endTime: '10:00', subject: 'Physique-Chimie', teacher: 'M. Rousseau', room: 'Labo 1', color: '#3b82f6', class: 'Terminale B' },
  { id: '14', day: 'Mercredi', startTime: '10:15', endTime: '11:15', subject: 'Mathématiques', teacher: 'M. Dupont', room: 'Salle 101', color: '#6366f1', class: 'Terminale B' },

  { id: '15', day: 'Jeudi', startTime: '08:00', endTime: '09:00', subject: 'SVT', teacher: 'Mme Leroy', room: 'Labo 2', color: '#14b8a6', class: 'Terminale B' },
  { id: '16', day: 'Jeudi', startTime: '09:00', endTime: '10:00', subject: 'Philosophie', teacher: 'M. Petit', room: 'Salle 402', color: '#8b5cf6', class: 'Terminale B' },
  { id: '17', day: 'Jeudi', startTime: '10:15', endTime: '12:15', subject: 'Arts Plastiques', teacher: 'Mme Faure', room: 'Atelier', color: '#f43f5e', class: 'Terminale B' },
  { id: '18', day: 'Jeudi', startTime: '14:00', endTime: '16:00', subject: 'Mathématiques', teacher: 'M. Dupont', room: 'Salle 101', color: '#6366f1', class: 'Terminale B' },

  { id: '19', day: 'Vendredi', startTime: '08:00', endTime: '09:00', subject: 'Anglais', teacher: 'Mme Smith', room: 'Lab Langues', color: '#10b981', class: 'Terminale B' },
  { id: '20', day: 'Vendredi', startTime: '09:00', endTime: '10:00', subject: 'Français', teacher: 'Mme Bernard', room: 'Salle 205', color: '#ec4899', class: 'Terminale B' },
  { id: '21', day: 'Vendredi', startTime: '10:15', endTime: '11:15', subject: 'Histoire-Géo', teacher: 'M. Moreau', room: 'Salle 312', color: '#f59e0b', class: 'Terminale B' },
  { id: '22', day: 'Vendredi', startTime: '14:00', endTime: '15:00', subject: 'SVT', teacher: 'Mme Leroy', room: 'Labo 2', color: '#14b8a6', class: 'Terminale B' },
  { id: '23', day: 'Vendredi', startTime: '15:00', endTime: '16:00', subject: 'Physique-Chimie', teacher: 'M. Rousseau', room: 'Labo 1', color: '#3b82f6', class: 'Terminale B' },
];

@Injectable({ providedIn: 'root' })
export class ScheduleService {
  getSchedule(className: string): ScheduleSlot[] {
    return MOCK_SCHEDULE.filter(s => s.class === className);
  }

  getAll(): ScheduleSlot[] {
    return MOCK_SCHEDULE;
  }

  add(slot: Omit<ScheduleSlot, 'id'>): ScheduleSlot {
    const newSlot = { ...slot, id: `slot-${Date.now()}` };
    MOCK_SCHEDULE.push(newSlot);
    return newSlot;
  }

  delete(id: string): void {
    const i = MOCK_SCHEDULE.findIndex(s => s.id === id);
    if (i !== -1) MOCK_SCHEDULE.splice(i, 1);
  }
}
