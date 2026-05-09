import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { PaymentService } from '../../core/services/payment.service';
import { Payment } from '../../core/models/payment.model';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.css',
})
export class PaymentsComponent implements OnInit {
  showAddForm = false;
  newPayment: Partial<Payment> = {};

  constructor(public auth: AuthService, public paymentService: PaymentService) {}

  ngOnInit() {
    this.paymentService.load().subscribe();
  }

  get targetStudentId(): string {
    const user = this.auth.currentUser();
    if (!user) return '';
    return user.role === 'parent' ? (user.childId ?? '') : user.id;
  }

  get payments(): Payment[] {
    return this.paymentService.getByStudent(this.targetStudentId)
      .sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime());
  }

  get stats() {
    return this.paymentService.getStats(this.targetStudentId);
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = { paid: 'Payé', pending: 'En attente', overdue: 'En retard', partial: 'Partiel' };
    return map[status] ?? status;
  }

  statusBadge(status: string): string {
    const map: Record<string, string> = { paid: 'badge-success', pending: 'badge-info', overdue: 'badge-danger', partial: 'badge-warning' };
    return map[status] ?? 'badge-info';
  }

  categoryIcon(cat: string): string {
    const map: Record<string, string> = { scolarite: '🎓', cantine: '🍽️', transport: '🚌', activite: '⛹️', autre: '📦' };
    return map[cat] ?? '📦';
  }

  markAsPaid(id: string) {
    this.paymentService.markAsPaid(id).subscribe();
  }

  addPayment() {
    if (!this.newPayment.label || !this.newPayment.amount) return;
    this.paymentService.add({
      studentId: this.targetStudentId,
      label:     this.newPayment.label!,
      amount:    this.newPayment.amount!,
      currency:  'EUR',
      category:  this.newPayment.category ?? 'autre',
      status:    'pending',
      dueDate:   this.newPayment.dueDate ? new Date(this.newPayment.dueDate) : new Date(),
      description: this.newPayment.description,
    }).subscribe(() => {
      this.newPayment = {};
      this.showAddForm = false;
    });
  }

  formatDate(d: Date | string): string {
    return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}
