import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';
import { BulletinPdfRequest, ClassBulletin, StudentBulletin } from '../models/bulletin.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class BulletinService {
  private _classBulletin = signal<ClassBulletin | null>(null);
  private _studentBulletin = signal<StudentBulletin | null>(null);
  private _loading = signal(false);

  readonly classBulletin = this._classBulletin.asReadonly();
  readonly studentBulletin = this._studentBulletin.asReadonly();
  readonly loading = this._loading.asReadonly();

  constructor(private http: HttpClient) {}

  loadClass(schoolClass: string, period: string): Observable<void> {
    this._loading.set(true);
    return this.http.get<ClassBulletin>(`${environment.apiUrl}/bulletins/class`, {
      params: { schoolClass, period },
    }).pipe(
      tap(b => { this._classBulletin.set(b); this._loading.set(false); }),
      map(() => void 0)
    );
  }

  loadStudent(studentId: string, period: string): Observable<void> {
    this._loading.set(true);
    return this.http.get<StudentBulletin>(
      `${environment.apiUrl}/bulletins/student/${studentId}`,
      { params: { period } }
    ).pipe(
      tap(b => { this._studentBulletin.set(b); this._loading.set(false); }),
      map(() => void 0)
    );
  }

  downloadPdf(request: BulletinPdfRequest): Observable<Blob> {
    return this.http.post(
      `${environment.apiUrl}/bulletins/pdf`,
      request,
      { responseType: 'blob' }
    );
  }
}