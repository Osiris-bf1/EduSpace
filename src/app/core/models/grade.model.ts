export type GradeType = 'controle' | 'devoir' | 'examen' | 'participation';

export interface Grade {
  id: string;
  studentId: string;
  subject: string;
  value: number;
  maxValue: number;
  coefficient: number;
  type: GradeType;
  description: string;
  date: Date;
  teacher: string;
  period: string;
}

export interface SubjectAverage {
  subject: string;
  average: number;
  grades: Grade[];
  teacher: string;
}