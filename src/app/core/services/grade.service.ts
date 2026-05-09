import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';
import { Grade, SubjectAverage } from '../models/grade.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class GradeService {
  private _grades = signal<Grade[]>([]);

  constructor(private http: HttpClient) {}

  load(studentId?: string): Observable<void> {
    const params: Record<string, string> = studentId ? { studentId } : {};
    return this.http.get<Grade[]>(`${environment.apiUrl}/grades`, { params }).pipe(
      tap(data => this._grades.set(data)),
      map(() => void 0)
    );
  }

  getByStudent(studentId: string): Grade[] {
    return this._grades().filter(g => g.studentId === studentId);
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

  addGrade(grade: Omit<Grade, 'id'>): Observable<Grade> {
    return this.http.post<Grade>(`${environment.apiUrl}/grades`, grade).pipe(
      tap(g => this._grades.update(list => [...list, g]))
    );
  }

  private calcAvg(grades: Grade[]): number {
    const total = grades.reduce((s, g) => s + g.value * g.coefficient, 0);
    const coeff = grades.reduce((s, g) => s + g.coefficient, 0);
    return coeff ? Math.round((total / coeff) * 100) / 100 : 0;
  }
}