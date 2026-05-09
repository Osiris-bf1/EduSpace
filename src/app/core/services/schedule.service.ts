import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';
import { ScheduleSlot } from '../models/schedule.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ScheduleService {
  private _schedule = signal<ScheduleSlot[]>([]);

  constructor(private http: HttpClient) {}

  load(className?: string): Observable<void> {
    const params: Record<string, string> = className ? { class: className } : {};
    return this.http.get<ScheduleSlot[]>(`${environment.apiUrl}/schedule`, { params }).pipe(
      tap(data => this._schedule.set(data)),
      map(() => void 0)
    );
  }

  getSchedule(className: string): ScheduleSlot[] {
    return this._schedule().filter(s => s.class === className);
  }

  getAll(): ScheduleSlot[] {
    return this._schedule();
  }

  add(slot: Omit<ScheduleSlot, 'id'>): Observable<ScheduleSlot> {
    return this.http.post<ScheduleSlot>(`${environment.apiUrl}/schedule`, slot).pipe(
      tap(s => this._schedule.update(list => [...list, s]))
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/schedule/${id}`).pipe(
      tap(() => this._schedule.update(list => list.filter(s => s.id !== id)))
    );
  }
}
