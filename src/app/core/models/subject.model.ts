export interface Subject {
  id: string;
  name: string;
  coefficient: number;
  teacherId?: string;
  teacherName?: string;
  classNames: string[];
}
