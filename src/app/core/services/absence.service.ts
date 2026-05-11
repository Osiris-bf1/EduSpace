import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';
import { Absence } from '../models/absence.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AbsenceService {
  private _absences = signal<Absence[]>([]);

  constructor(private http: HttpClient) {}

  load(studentId?: string): Observable<void> {
    const params: Record<string, string> = studentId ? { studentId } : {};
    return this.http.get<Absence[]>(`${environment.apiUrl}/absences`, { params }).pipe(
      tap(data => this._absences.set(data)),
      map(() => void 0)
    );
  }

  getByStudent(studentId: string): Absence[] {
    return this._absences().filter(a => a.studentId === studentId);
  }

  getAll(): Absence[] {
    return this._absences();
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

  add(absence: Omit<Absence, 'id'>): Observable<Absence> {
    return this.http.post<Absence>(`${environment.apiUrl}/absences`, absence).pipe(
      tap(a => this._absences.update(list => [...list, a]))
    );
  }

  update(id: string, status: Absence['status'], reason?: string): Observable<void> {
    return this.http.patch<Absence>(`${environment.apiUrl}/absences/${id}/status`, { status, reason }).pipe(
      tap(updated => this._absences.update(list => list.map(a => a.id === id ? updated : a))),
      map(() => void 0)
    );
  }

  submitJustification(id: string, comment: string, file?: File): Observable<void> {
    const formData = new FormData();
    formData.append('comment', comment);
    if (file) formData.append('file', file);
    return this.http.post<void>(`${environment.apiUrl}/absences/${id}/justification`, formData).pipe(
      tap(() => this._absences.update(list =>
        list.map(a => a.id === id
          ? { ...a, justificationRequested: true, justificationComment: comment }
          : a
        )
      ))
    );
  }

  validateJustification(id: string, comment?: string): Observable<void> {
    return this.http.post<Absence>(`${environment.apiUrl}/absences/${id}/justification/validate`, { comment }).pipe(
      tap(updated => this._absences.update(list => list.map(a => a.id === id ? updated : a))),
      map(() => void 0)
    );
  }

  rejectJustification(id: string, comment?: string): Observable<void> {
    return this.http.post<Absence>(`${environment.apiUrl}/absences/${id}/justification/reject`, { comment }).pipe(
      tap(updated => this._absences.update(list => list.map(a => a.id === id ? updated : a))),
      map(() => void 0)
    );
  }

  downloadJustificationFile(id: string): Observable<Blob> {
    return this.http.get(`${environment.apiUrl}/absences/${id}/justification/file`, {
      responseType: 'blob',
    });
  }
}