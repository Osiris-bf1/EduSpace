export type PaymentStatus = 'paid' | 'pending' | 'overdue' | 'partial';
export type PaymentCategory = 'scolarite' | 'cantine' | 'transport' | 'activite' | 'autre';

export interface Payment {
  id: string;
  studentId: string;
  label: string;
  amount: number;
  paidAmount?: number;
  currency: string;
  category: PaymentCategory;
  status: PaymentStatus;
  dueDate: Date;
  paidDate?: Date;
  description?: string;
  receiptUrl?: string;
}
