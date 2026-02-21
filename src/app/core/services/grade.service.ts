import { Injectable } from '@angular/core';
import { Grade, SubjectAverage } from '../models/grade.model';

const MOCK_GRADES: Grade[] = [
  { id: 'g1', studentId: 'stu-1', subject: 'Mathématiques', value: 16, maxValue: 20, coefficient: 3, type: 'controle', description: 'Contrôle fonctions', date: new Date('2024-10-05'), teacher: 'M. Dupont', period: 'Trimestre 1' },
  { id: 'g2', studentId: 'stu-1', subject: 'Mathématiques', value: 14.5, maxValue: 20, coefficient: 3, type: 'devoir', description: 'Devoir algèbre', date: new Date('2024-11-12'), teacher: 'M. Dupont', period: 'Trimestre 1' },
  { id: 'g3', studentId: 'stu-1', subject: 'Mathématiques', value: 17, maxValue: 20, coefficient: 4, type: 'examen', description: 'Examen de trimestre', date: new Date('2024-12-10'), teacher: 'M. Dupont', period: 'Trimestre 1' },
  { id: 'g4', studentId: 'stu-1', subject: 'Français', value: 13, maxValue: 20, coefficient: 2, type: 'controle', description: 'Commentaire composé', date: new Date('2024-10-08'), teacher: 'Mme Bernard', period: 'Trimestre 1' },
  { id: 'g5', studentId: 'stu-1', subject: 'Français', value: 15, maxValue: 20, coefficient: 2, type: 'devoir', description: 'Dissertation', date: new Date('2024-11-20'), teacher: 'Mme Bernard', period: 'Trimestre 1' },
  { id: 'g6', studentId: 'stu-1', subject: 'Français', value: 14, maxValue: 20, coefficient: 3, type: 'examen', description: 'Examen de trimestre', date: new Date('2024-12-11'), teacher: 'Mme Bernard', period: 'Trimestre 1' },
  { id: 'g7', studentId: 'stu-1', subject: 'Anglais', value: 18, maxValue: 20, coefficient: 2, type: 'controle', description: 'Compréhension orale', date: new Date('2024-10-15'), teacher: 'Mme Smith', period: 'Trimestre 1' },
  { id: 'g8', studentId: 'stu-1', subject: 'Anglais', value: 17.5, maxValue: 20, coefficient: 2, type: 'examen', description: 'Examen de trimestre', date: new Date('2024-12-12'), teacher: 'Mme Smith', period: 'Trimestre 1' },
  { id: 'g9', studentId: 'stu-1', subject: 'Physique-Chimie', value: 12, maxValue: 20, coefficient: 2, type: 'controle', description: 'TP Chimie', date: new Date('2024-10-20'), teacher: 'M. Rousseau', period: 'Trimestre 1' },
  { id: 'g10', studentId: 'stu-1', subject: 'Physique-Chimie', value: 11.5, maxValue: 20, coefficient: 3, type: 'examen', description: 'Examen de trimestre', date: new Date('2024-12-13'), teacher: 'M. Rousseau', period: 'Trimestre 1' },
  { id: 'g11', studentId: 'stu-1', subject: 'Histoire-Géo', value: 15, maxValue: 20, coefficient: 2, type: 'controle', description: 'La Seconde Guerre Mondiale', date: new Date('2024-10-25'), teacher: 'M. Moreau', period: 'Trimestre 1' },
  { id: 'g12', studentId: 'stu-1', subject: 'Histoire-Géo', value: 16, maxValue: 20, coefficient: 2, type: 'examen', description: 'Examen de trimestre', date: new Date('2024-12-14'), teacher: 'M. Moreau', period: 'Trimestre 1' },
  { id: 'g13', studentId: 'stu-1', subject: 'Philosophie', value: 13, maxValue: 20, coefficient: 2, type: 'devoir', description: 'Dissertation Kant', date: new Date('2024-11-05'), teacher: 'M. Petit', period: 'Trimestre 1' },
  { id: 'g14', studentId: 'stu-1', subject: 'SVT', value: 14, maxValue: 20, coefficient: 2, type: 'controle', description: 'Génétique', date: new Date('2024-10-30'), teacher: 'Mme Leroy', period: 'Trimestre 1' },
];

@Injectable({ providedIn: 'root' })
export class GradeService {
  getByStudent(studentId: string): Grade[] {
    return MOCK_GRADES.filter(g => g.studentId === studentId);
  }

  getSubjectAverages(studentId: string): SubjectAverage[] {
    const grades = this.getByStudent(studentId);
    const bySubject = grades.reduce((acc, g) => {
      if (!acc[g.subject]) acc[g.subject] = { subject: g.subject, grades: [], teacher: g.teacher };
      acc[g.subject].grades.push(g);
      return acc;
    }, {} as Record<string, { subject: string; grades: Grade[]; teacher: string }>);

    return Object.values(bySubject).map(s => ({
      ...s,
      average: this.calcAvg(s.grades),
    }));
  }

  getOverallAverage(studentId: string): number {
    const avgs = this.getSubjectAverages(studentId);
    if (!avgs.length) return 0;
    return Math.round((avgs.reduce((s, a) => s + a.average, 0) / avgs.length) * 100) / 100;
  }

  private calcAvg(grades: Grade[]): number {
    const total = grades.reduce((s, g) => s + g.value * g.coefficient, 0);
    const coeff = grades.reduce((s, g) => s + g.coefficient, 0);
    return coeff ? Math.round((total / coeff) * 100) / 100 : 0;
  }

  addGrade(grade: Omit<Grade, 'id'>): Grade {
    const newGrade = { ...grade, id: `g-${Date.now()}` };
    MOCK_GRADES.push(newGrade);
    return newGrade;
  }
}
