import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';
import { Book } from '../models/book.model';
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

  getBorrowedByUser(userId: string): Book[] {
    return this._books().filter(b => b.borrowedBy === userId);
  }

  borrow(bookId: string, userId: string): Observable<void> {
    return this.http.post<Book>(`${environment.apiUrl}/library/books/${bookId}/borrow`, {}).pipe(
      tap(updated => this._books.update(list => list.map(b => b.id === bookId ? updated : b))),
      map(() => void 0)
    );
  }

  returnBook(bookId: string): Observable<void> {
    return this.http.post<Book>(`${environment.apiUrl}/library/books/${bookId}/return`, {}).pipe(
      tap(updated => this._books.update(list => list.map(b => b.id === bookId ? updated : b))),
      map(() => void 0)
    );
  }

  add(book: Omit<Book, 'id'>): Observable<Book> {
    return this.http.post<Book>(`${environment.apiUrl}/library/books`, book).pipe(
      tap(b => this._books.update(list => [...list, b]))
    );
  }
}
