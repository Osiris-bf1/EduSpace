import { Injectable } from '@angular/core';
import { Payment } from '../models/payment.model';

const MOCK_PAYMENTS: Payment[] = [
  { id: 'p1', studentId: 'stu-1', label: 'Frais de scolarité - Trimestre 1', amount: 850, currency: 'EUR', category: 'scolarite', status: 'paid', dueDate: new Date('2024-09-15'), paidDate: new Date('2024-09-10'), description: 'Frais du 1er trimestre scolaire' },
  { id: 'p2', studentId: 'stu-1', label: 'Cantine scolaire - Octobre', amount: 120, currency: 'EUR', category: 'cantine', status: 'paid', dueDate: new Date('2024-10-01'), paidDate: new Date('2024-09-30') },
  { id: 'p3', studentId: 'stu-1', label: 'Transport scolaire - Trimestre 1', amount: 210, currency: 'EUR', category: 'transport', status: 'paid', dueDate: new Date('2024-09-20'), paidDate: new Date('2024-09-18') },
  { id: 'p4', studentId: 'stu-1', label: 'Frais de scolarité - Trimestre 2', amount: 850, currency: 'EUR', category: 'scolarite', status: 'pending', dueDate: new Date('2025-01-15'), description: 'Frais du 2ème trimestre scolaire' },
  { id: 'p5', studentId: 'stu-1', label: 'Cantine scolaire - Novembre', amount: 120, currency: 'EUR', category: 'cantine', status: 'overdue', dueDate: new Date('2024-11-01'), description: 'En retard de paiement' },
  { id: 'p6', studentId: 'stu-1', label: 'Voyage scolaire - Rome', amount: 450, currency: 'EUR', category: 'activite', status: 'partial', paidAmount: 200, dueDate: new Date('2025-02-01'), description: 'Voyage culturel en Italie' },
];

@Injectable({ providedIn: 'root' })
export class PaymentService {
  getByStudent(studentId: string): Payment[] {
    return MOCK_PAYMENTS.filter(p => p.studentId === studentId);
  }

  getAll(): Payment[] {
    return MOCK_PAYMENTS;
  }

  getStats(studentId: string) {
    const payments = this.getByStudent(studentId);
    const totalDue = payments.reduce((s, p) => s + p.amount, 0);
    const totalPaid = payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0)
      + payments.filter(p => p.status === 'partial').reduce((s, p) => s + (p.paidAmount || 0), 0);
    return {
      totalDue,
      totalPaid,
      totalPending: payments.filter(p => p.status === 'pending').reduce((s, p) => s + p.amount, 0),
      totalOverdue: payments.filter(p => p.status === 'overdue').reduce((s, p) => s + p.amount, 0),
    };
  }

  add(payment: Omit<Payment, 'id'>): Payment {
    const newPayment = { ...payment, id: `p-${Date.now()}` };
    MOCK_PAYMENTS.push(newPayment);
    return newPayment;
  }

  markAsPaid(id: string): void {
    const p = MOCK_PAYMENTS.find(p => p.id === id);
    if (p) { p.status = 'paid'; p.paidDate = new Date(); p.paidAmount = p.amount; }
  }
}
