export interface GradeWeightConfig {
  note1Label: string;   // ex: "Devoir 1"
  note1Weight: number;  // ex: 30 (%)
  note2Label: string;   // ex: "Devoir 2"
  note2Weight: number;  // ex: 30 (%)
  examLabel: string;    // ex: "Examen"
  examWeight: number;   // ex: 40 (%)
}

export interface SubjectGradeEntry {
  id: string;
  studentId: string;
  subject: string;
  period: string;
  note1?: number;   // /20
  note2?: number;   // /20
  exam?: number;    // /20
  teacher: string;
}
