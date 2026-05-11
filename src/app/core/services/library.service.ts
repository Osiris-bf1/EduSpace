import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';
import { Book, BookStatus } from '../models/book.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LibraryService {
  private _books = signal<Book[]>([]);

  constructor(private http: HttpClient) {}

  load(query?: string): Observable<void> {
    const params: Record<string, string> = query ? { search: query } : {};
    return this.http.get<Book[]>(`${environment.apiUrl}/library/books`, { params }).pipe(
      tap(data => this._books.set(data)),
      map(() => void 0)
    );
  }

  getAll(): Book[] {
    return this._books();
  }

  search(query: string): Book[] {
    const q = query.toLowerCase();
    return this._books().filter(b =>
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q)
    );
  }

  add(book: Omit<Book, 'id'>, cover?: File, file?: File): Observable<Book> {
    const formData = new FormData();
    formData.append('title', book.title);
    formData.append('author', book.author);
    formData.append('isbn', book.isbn);
    formData.append('category', book.category);
    formData.append('description', book.description);
    formData.append('year', String(book.year));
    if (cover) formData.append('cover', cover);
    if (file) formData.append('file', file);
    return this.http.post<Book>(`${environment.apiUrl}/library/books`, formData).pipe(
      tap(b => this._books.update(list => [...list, b]))
    );
  }

  setStatus(id: string, status: BookStatus): Observable<void> {
    return this.http.patch<Book>(`${environment.apiUrl}/library/books/${id}/status`, { status }).pipe(
      tap(updated => this._books.update(list => list.map(b => b.id === id ? updated : b))),
      map(() => void 0)
    );
  }

  getCover(id: string): Observable<Blob> {
    return this.http.get(`${environment.apiUrl}/library/books/${id}/cover`, {
      responseType: 'blob',
    });
  }

  downloadFile(id: string): Observable<Blob> {
    return this.http.get(`${environment.apiUrl}/library/books/${id}/file`, {
      responseType: 'blob',
    });
  }
}
