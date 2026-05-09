import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, of, catchError, tap, map } from 'rxjs';
import { User, UserRole } from '../models/user.model';
import { environment } from '../../../environments/environment';

interface LoginResponse {
  token: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _currentUser = signal<User | null>(null);
  private _allUsers = signal<User[]>([]);

  readonly currentUser = this._currentUser.asReadonly();

  constructor(private http: HttpClient, private router: Router) {
    const stored = localStorage.getItem('currentUser');
    if (stored) {
      try { this._currentUser.set(JSON.parse(stored)); } catch {}
    }
  }

  login(email: string, password: string): Observable<'ok' | 'invalid' | 'inactive'> {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, { email, password }).pipe(
      tap(res => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('currentUser', JSON.stringify(res.user));
        this._currentUser.set(res.user);
      }),
      map(() => 'ok' as const),
      catchError((err: HttpErrorResponse) => {
        if (err.status === 403) return of('inactive' as const);
        return of('invalid' as const);
      })
    );
  }

  logout(): void {
    this.http.post(`${environment.apiUrl}/auth/logout`, {}).subscribe();
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    this._currentUser.set(null);
    this.router.navigate(['/login']);
  }

  get isLoggedIn(): boolean {
    return this._currentUser() !== null;
  }

  get role(): UserRole | null {
    return this._currentUser()?.role ?? null;
  }

  hasRole(...roles: UserRole[]): boolean {
    const user = this._currentUser();
    return user ? roles.includes(user.role) : false;
  }

  // ── Admin : utilisateurs ──────────────────────────────────────────────────

  loadUsers(): Observable<void> {
    return this.http.get<User[]>(`${environment.apiUrl}/admin/users`).pipe(
      tap(users => this._allUsers.set(users)),
      map(() => void 0)
    );
  }

  getAllUsers(): User[] {
    return this._allUsers();
  }

  getStudents(): User[] {
    return this._allUsers().filter(u => u.role === 'student');
  }

  generateEmail(firstName: string, lastName: string, excluded: Set<string> = new Set()): string {
    const normalize = (s: string) =>
      s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');
    const base = `${normalize(firstName)}.${normalize(lastName)}`;
    const domain = '@stviateur.com';
    const users = this._allUsers();
    const taken = (e: string) => excluded.has(e) || !!users.find(u => u.email === e);
    if (!taken(`${base}${domain}`)) return `${base}${domain}`;
    let i = 2;
    while (taken(`${base}${i}${domain}`)) i++;
    return `${base}${i}${domain}`;
  }

  updateUser(id: string, patch: Partial<Omit<User, 'id' | 'createdAt'>>): Observable<User> {
    return this.http.patch<User>(`${environment.apiUrl}/admin/users/${id}`, patch).pipe(
      tap(updated => this._allUsers.update(list =>
        list.map(u => u.id === id ? updated : u)
      ))
    );
  }

  addUser(user: Omit<User, 'id' | 'createdAt'>): Observable<User> {
    return this.http.post<User>(`${environment.apiUrl}/admin/users`, user).pipe(
      tap(u => this._allUsers.update(list => [...list, u]))
    );
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/admin/users/${id}`).pipe(
      tap(() => this._allUsers.update(list => list.filter(u => u.id !== id)))
    );
  }

  toggleStatus(id: string): Observable<void> {
    return this.http.patch<{ id: string; status: string }>(
      `${environment.apiUrl}/admin/users/${id}/status`, {}
    ).pipe(
      tap(res => this._allUsers.update(list =>
        list.map(u => u.id === id ? { ...u, status: res.status as User['status'] } : u)
      )),
      map(() => void 0)
    );
  }

  bulkAddStudents(
    rows: Array<{ firstName: string; lastName: string; email: string; phone?: string; class: string }>
  ): Observable<User[]> {
    const body = rows.map(r => ({
      firstName: r.firstName,
      lastName: r.lastName,
      email: r.email,
      role: 'student' as const,
      status: 'active' as const,
      class: r.class,
      phone: r.phone,
    }));
    return this.http.post<User[]>(`${environment.apiUrl}/admin/users/bulk`, body).pipe(
      tap(users => this._allUsers.update(list => [...list, ...users]))
    );
  }
}