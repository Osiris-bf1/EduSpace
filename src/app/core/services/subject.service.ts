import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';
import { Subject } from '../models/subject.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SubjectService {
  private _subjects = signal<Subject[]>([]);

  constructor(private http: HttpClient) {}

  load(): Observable<void> {
    return this.http.get<Subject[]>(`${environment.apiUrl}/subjects`).pipe(
      tap(data => this._subjects.set(data)),
      map(() => void 0)
    );
  }

  getAll(): Subject[] {
    return this._subjects();
  }

  create(data: { name: string; coefficient: number; teacherId?: string; classNames?: string[] }): Observable<Subject> {
    return this.http.post<Subject>(`${environment.apiUrl}/subjects`, data).pipe(
      tap(s => this._subjects.update(list => [...list, s]))
    );
  }

  assignTeacher(id: string, teacherId: string): Observable<void> {
    return this.http.patch<Subject>(`${environment.apiUrl}/subjects/${id}/teacher`, { teacherId }).pipe(
      tap(updated => this._subjects.update(list => list.map(s => s.id === id ? updated : s))),
      map(() => void 0)
    );
  }

  updateCoefficient(id: string, coefficient: number): Observable<void> {
    return this.http.patch<Subject>(`${environment.apiUrl}/subjects/${id}/coefficient`, { coefficient }).pipe(
      tap(updated => this._subjects.update(list => list.map(s => s.id === id ? updated : s))),
      map(() => void 0)
    );
  }

  assignClasses(id: string, classNames: string[]): Observable<void> {
    return this.http.patch<Subject>(`${environment.apiUrl}/subjects/${id}/classes`, { classNames }).pipe(
      tap(updated => this._subjects.update(list => list.map(s => s.id === id ? updated : s))),
      map(() => void 0)
    );
  }
}
