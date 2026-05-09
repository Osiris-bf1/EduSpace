import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, map } from 'rxjs';
import { Payment } from '../models/payment.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private _payments = signal<Payment[]>([]);

  constructor(private http: HttpClient) {}

  load(studentId?: string): Observable<void> {
    const params: Record<string, string> = studentId ? { studentId } : {};
    return this.http.get<Payment[]>(`${environment.apiUrl}/payments`, { params }).pipe(
      tap(data => this._payments.set(data)),
      map(() => void 0)
    );
  }

  getByStudent(studentId: string): Payment[] {
    return this._payments().filter(p => p.studentId === studentId);
  }

  getAll(): Payment[] {
    return this._payments();
  }

  getStats(studentId: string) {
    const payments = this.getByStudent(studentId);
    const totalDue = payments.reduce((s, p) => s + p.amount, 0);
    const totalPaid =
      payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0) +
      payments.filter(p => p.status === 'partial').reduce((s, p) => s + (p.paidAmount ?? 0), 0);
    return {
      totalDue,
      totalPaid,
      totalPending: payments.filter(p => p.status === 'pending').reduce((s, p) => s + p.amount, 0),
      totalOverdue: payments.filter(p => p.status === 'overdue').reduce((s, p) => s + p.amount, 0),
    };
  }

  add(payment: Omit<Payment, 'id'>): Observable<Payment> {
    return this.http.post<Payment>(`${environment.apiUrl}/payments`, payment).pipe(
      tap(p => this._payments.update(list => [...list, p]))
    );
  }

  markAsPaid(id: string): Observable<void> {
    return this.http.patch<Payment>(`${environment.apiUrl}/payments/${id}/pay`, {}).pipe(
      tap(updated => this._payments.update(list => list.map(p => p.id === id ? updated : p))),
      map(() => void 0)
    );
  }
}
