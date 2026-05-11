export interface BulletinGrade {
  type: string;
  description: string;
  value: number;
  maxValue: number;
  coefficient: number;
}

export interface BulletinSubjectRequest {
  name: string;
  coefficient: number;
  teacher: string;
  grades: BulletinGrade[];
}

export interface BulletinPdfRequest {
  studentName: string;
  schoolClass: string;
  period: string;
  schoolYear: string;
  rank: number;
  totalStudents: number;
  subjects: BulletinSubjectRequest[];
}

// ── Response types (GET endpoints) ──────────────────────────────────────────

export interface BulletinSubjectEntry {
  subject: string;
  note1?: number;
  note2?: number;
  exam?: number;
  average: number | null;
  teacher?: string;
}

export interface StudentBulletin {
  studentId: string;
  studentName: string;
  schoolClass: string;
  period: string;
  schoolYear: string;
  subjects: BulletinSubjectEntry[];
  overallAverage: number;
}

export interface ClassBulletin {
  schoolClass: string;
  period: string;
  students: StudentBulletin[];
}