import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SchoolClassService {
  private _classes = signal<string[]>([]);

  readonly classes = this._classes.asReadonly();

  constructor(private http: HttpClient) {}

  load(): Observable<void> {
    return this.http.get<string[]>(`${environment.apiUrl}/classes`).pipe(
      tap(data => this._classes.set(data)),
      map(() => void 0)
    );
  }

  addClass(name: string): Observable<void> {
    const trimmed = name.trim();
    return this.http.post<{ name: string }>(`${environment.apiUrl}/classes`, { name: trimmed }).pipe(
      tap(res => this._classes.update(list => [...list, res.name].sort())),
      map(() => void 0)
    );
  }

  removeClass(name: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/classes/${encodeURIComponent(name)}`).pipe(
      tap(() => this._classes.update(list => list.filter(c => c !== name)))
    );
  }
}
