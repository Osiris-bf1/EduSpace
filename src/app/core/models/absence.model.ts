export type AbsenceStatus = 'justified' | 'unjustified' | 'pending';
export type AbsenceType = 'absence' | 'retard';

export interface Absence {
  id: string;
  studentId: string;
  date: Date;
  startTime?: string;
  endTime?: string;
  subject?: string;
  type: AbsenceType;
  status: AbsenceStatus;
  reason?: string;
  teacher?: string;
  justificationComment?: string;
  justificationFileName?: string;
  justificationRequested?: boolean;
}