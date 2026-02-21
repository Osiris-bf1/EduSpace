export type BookStatus = 'available' | 'borrowed' | 'reserved';
export type BookCategory = 'roman' | 'science' | 'histoire' | 'mathematiques' | 'litterature' | 'autre';

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: BookCategory;
  description: string;
  coverUrl?: string;
  status: BookStatus;
  borrowedBy?: string;
  borrowedDate?: Date;
  returnDate?: Date;
  totalCopies: number;
  availableCopies: number;
  year: number;
}
