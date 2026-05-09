import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';
import { Message } from '../models/message.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class MessageService {
  private _messages = signal<Message[]>([]);

  constructor(private http: HttpClient) {}

  load(): Observable<void> {
    return this.http.get<Message[]>(`${environment.apiUrl}/messages`).pipe(
      tap(data => this._messages.set(data)),
      map(() => void 0)
    );
  }

  getAll(): Message[] {
    return [...this._messages()].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  getForUser(userId: string): Message[] {
    return this.getAll().filter(m =>
      m.type === 'announcement' || m.type === 'notification' ||
      m.recipientId === userId || m.senderId === userId
    );
  }

  getUnreadCount(userId: string): number {
    return this.getForUser(userId).filter(m => !m.isRead).length;
  }

  markAsRead(id: string): Observable<void> {
    return this.http.patch<{ id: string; isRead: boolean }>(
      `${environment.apiUrl}/messages/${id}/read`, {}
    ).pipe(
      tap(() => this._messages.update(list =>
        list.map(m => m.id === id ? { ...m, isRead: true } : m)
      )),
      map(() => void 0)
    );
  }

  send(message: Omit<Message, 'id' | 'isRead' | 'date'>): Observable<Message> {
    return this.http.post<Message>(`${environment.apiUrl}/messages`, message).pipe(
      tap(m => this._messages.update(list => [m, ...list]))
    );
  }
}
