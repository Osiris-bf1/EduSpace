import { Injectable } from '@angular/core';
import { Book } from '../models/book.model';

const MOCK_BOOKS: Book[] = [
  { id: 'b1', title: 'Les Misérables', author: 'Victor Hugo', isbn: '978-2-07-040850-4', category: 'roman', description: 'Chef-d\'œuvre de la littérature française racontant l\'histoire de Jean Valjean.', status: 'available', totalCopies: 3, availableCopies: 2, year: 1862 },
  { id: 'b2', title: 'L\'Étranger', author: 'Albert Camus', isbn: '978-2-07-036024-7', category: 'roman', description: 'Roman emblématique de l\'absurde et de l\'existentialisme.', status: 'borrowed', borrowedBy: 'stu-1', borrowedDate: new Date('2024-11-01'), returnDate: new Date('2024-11-30'), totalCopies: 2, availableCopies: 0, year: 1942 },
  { id: 'b3', title: 'Physique-Chimie Terminale', author: 'Collectif', isbn: '978-2-01-395678-9', category: 'science', description: 'Manuel officiel de Physique-Chimie pour la Terminale générale.', status: 'available', totalCopies: 15, availableCopies: 8, year: 2023 },
  { id: 'b4', title: 'Mathématiques Terminale', author: 'Collectif', isbn: '978-2-01-395234-7', category: 'mathematiques', description: 'Manuel officiel de Mathématiques pour la Terminale générale.', status: 'available', totalCopies: 15, availableCopies: 5, year: 2023 },
  { id: 'b5', title: 'Histoire de France', author: 'Jules Michelet', isbn: '978-2-07-073846-3', category: 'histoire', description: 'L\'histoire complète de France depuis les origines jusqu\'à la Révolution.', status: 'available', totalCopies: 4, availableCopies: 3, year: 1833 },
  { id: 'b6', title: 'Le Petit Prince', author: 'Antoine de Saint-Exupéry', isbn: '978-2-07-040850-1', category: 'roman', description: 'Conte philosophique et poétique, l\'un des livres les plus lus au monde.', status: 'reserved', totalCopies: 5, availableCopies: 1, year: 1943 },
  { id: 'b7', title: 'Madame Bovary', author: 'Gustave Flaubert', isbn: '978-2-07-041216-7', category: 'litterature', description: 'Roman réaliste qui décrit l\'ennui et les illusions romantiques d\'Emma Bovary.', status: 'available', totalCopies: 3, availableCopies: 3, year: 1857 },
  { id: 'b8', title: 'SVT Terminale', author: 'Collectif', isbn: '978-2-01-395890-5', category: 'science', description: 'Manuel officiel de Sciences de la Vie et de la Terre pour la Terminale.', status: 'available', totalCopies: 12, availableCopies: 6, year: 2023 },
  { id: 'b9', title: 'Philosophie Terminale', author: 'Collectif', isbn: '978-2-01-395456-3', category: 'autre', description: 'Manuel officiel de Philosophie pour la Terminale.', status: 'available', totalCopies: 10, availableCopies: 7, year: 2023 },
  { id: 'b10', title: 'Germinal', author: 'Émile Zola', isbn: '978-2-07-040026-3', category: 'roman', description: 'Roman naturaliste sur la condition ouvrière dans les mines du Nord.', status: 'available', totalCopies: 4, availableCopies: 4, year: 1885 },
];

@Injectable({ providedIn: 'root' })
export class LibraryService {
  getAll(): Book[] {
    return MOCK_BOOKS;
  }

  search(query: string): Book[] {
    const q = query.toLowerCase();
    return MOCK_BOOKS.filter(b => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.category.toLowerCase().includes(q));
  }

  getBorrowedByUser(userId: string): Book[] {
    return MOCK_BOOKS.filter(b => b.borrowedBy === userId);
  }

  borrow(bookId: string, userId: string): void {
    const b = MOCK_BOOKS.find(b => b.id === bookId);
    if (b && b.availableCopies > 0) {
      b.status = 'borrowed';
      b.borrowedBy = userId;
      b.borrowedDate = new Date();
      b.returnDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
      b.availableCopies--;
    }
  }

  returnBook(bookId: string): void {
    const b = MOCK_BOOKS.find(b => b.id === bookId);
    if (b) {
      b.status = b.availableCopies + 1 < b.totalCopies ? 'available' : 'available';
      b.borrowedBy = undefined;
      b.borrowedDate = undefined;
      b.returnDate = undefined;
      b.availableCopies++;
    }
  }

  add(book: Omit<Book, 'id'>): Book {
    const newBook = { ...book, id: `b-${Date.now()}` };
    MOCK_BOOKS.push(newBook);
    return newBook;
  }
}
