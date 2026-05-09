import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';
import { ContactMessage } from '../models/contact-message.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ContactMessageService {
  private _messages = signal<ContactMessage[]>([]);

  readonly messages = this._messages.asReadonly();
  readonly unreadCount = computed(() => this._messages().filter(m => !m.read).length);

  constructor(private http: HttpClient) {}

  load(): Observable<void> {
    return this.http.get<ContactMessage[]>(`${environment.apiUrl}/admin/contact-messages`).pipe(
      tap(msgs => this._messages.set(msgs)),
      map(() => void 0)
    );
  }

  markRead(id: string): Observable<void> {
    return this.http.patch<ContactMessage>(`${environment.apiUrl}/admin/contact-messages/${id}/read`, {}).pipe(
      tap(() => this._messages.update(list =>
        list.map(m => m.id === id ? { ...m, read: true } : m)
      )),
      map(() => void 0)
    );
  }

  reply(id: string, content: string, files: File[] = []): Observable<void> {
    const form = new FormData();
    form.append('content', content);
    files.forEach(f => form.append('files', f));
    return this.http.post<ContactMessage>(`${environment.apiUrl}/admin/contact-messages/${id}/reply`, form).pipe(
      tap(updated => this._messages.update(list =>
        list.map(m => m.id === id ? updated : m)
      )),
      map(() => void 0)
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/admin/contact-messages/${id}`).pipe(
      tap(() => this._messages.update(list => list.filter(m => m.id !== id)))
    );
  }
}
