import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';
import { Document, DocumentAccess } from '../models/document.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class DocumentService {
  private _documents = signal<Document[]>([]);

  constructor(private http: HttpClient) {}

  load(category?: string): Observable<void> {
    const params: Record<string, string> = category ? { category } : {};
    return this.http.get<Document[]>(`${environment.apiUrl}/documents`, { params }).pipe(
      tap(data => this._documents.set(data)),
      map(() => void 0)
    );
  }

  getForRole(role: DocumentAccess): Document[] {
    return this._documents().filter(d => d.access.includes(role) || d.access.includes('all'));
  }

  getAll(): Document[] {
    return this._documents();
  }

  add(doc: Omit<Document, 'id'>): Observable<Document> {
    return this.http.post<Document>(`${environment.apiUrl}/documents`, doc).pipe(
      tap(d => this._documents.update(list => [...list, d]))
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/documents/${id}`).pipe(
      tap(() => this._documents.update(list => list.filter(d => d.id !== id)))
    );
  }
}
