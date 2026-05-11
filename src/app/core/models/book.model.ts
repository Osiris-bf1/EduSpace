export type BookCategory = 'roman' | 'science' | 'histoire' | 'mathematiques' | 'litterature' | 'autre';
export type BookStatus = 'available' | 'unavailable';

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: BookCategory;
  description: string;
  coverUrl?: string;
  fileUrl?: string;
  status: BookStatus;
  year: number;
}
