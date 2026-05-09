import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { LibraryService } from '../../core/services/library.service';
import { Book } from '../../core/models/book.model';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent],
  templateUrl: './library.component.html',
  styleUrl: './library.component.css',
})
export class LibraryComponent implements OnInit {
  searchQuery = signal('');
  selectedCategory = signal<string>('all');
  showAddForm = signal(false);
  newBook: Partial<Book> = {};

  categories = [
    { value: 'all',          label: 'Toutes les catégories' },
    { value: 'roman',        label: 'Romans' },
    { value: 'science',      label: 'Sciences' },
    { value: 'histoire',     label: 'Histoire' },
    { value: 'mathematiques',label: 'Mathématiques' },
    { value: 'litterature',  label: 'Littérature' },
    { value: 'autre',        label: 'Autre' },
  ];

  constructor(public auth: AuthService, public libraryService: LibraryService) {}

  ngOnInit() {
    this.libraryService.load().subscribe();
  }

  get books(): Book[] {
    let books = this.searchQuery()
      ? this.libraryService.search(this.searchQuery())
      : this.libraryService.getAll();
    if (this.selectedCategory() !== 'all') {
      books = books.filter(b => b.category === this.selectedCategory());
    }
    return books;
  }

  get myBorrowedBooks(): Book[] {
    const user = this.auth.currentUser();
    return user ? this.libraryService.getBorrowedByUser(user.id) : [];
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = { available: 'Disponible', borrowed: 'Emprunté', reserved: 'Réservé' };
    return map[status] ?? status;
  }

  statusBadge(status: string): string {
    const map: Record<string, string> = { available: 'badge-success', borrowed: 'badge-danger', reserved: 'badge-warning' };
    return map[status] ?? 'badge-info';
  }

  categoryLabel(cat: string): string {
    const map: Record<string, string> = {
      roman: 'Roman', science: 'Science', histoire: 'Histoire',
      mathematiques: 'Maths', litterature: 'Littérature', autre: 'Autre',
    };
    return map[cat] ?? cat;
  }

  borrow(bookId: string) {
    this.libraryService.borrow(bookId, this.auth.currentUser()?.id ?? '').subscribe();
  }

  returnBook(bookId: string) {
    this.libraryService.returnBook(bookId).subscribe();
  }

  addBook() {
    if (!this.newBook.title || !this.newBook.author) return;
    this.libraryService.add({
      title:           this.newBook.title!,
      author:          this.newBook.author!,
      isbn:            this.newBook.isbn ?? '',
      category:        this.newBook.category ?? 'autre',
      description:     this.newBook.description ?? '',
      status:          'available',
      totalCopies:     this.newBook.totalCopies ?? 1,
      availableCopies: this.newBook.totalCopies ?? 1,
      year:            this.newBook.year ?? new Date().getFullYear(),
    }).subscribe(() => {
      this.newBook = {};
      this.showAddForm.set(false);
    });
  }

  getCoverColor(book: Book): string {
    const colors: Record<string, string> = {
      roman: 'cover-roman', science: 'cover-science', histoire: 'cover-histoire',
      mathematiques: 'cover-maths', litterature: 'cover-litterature', autre: 'cover-autre',
    };
    return colors[book.category] ?? 'cover-autre';
  }

  formatDate(d?: Date): string {
    if (!d) return '';
    return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  }
}
