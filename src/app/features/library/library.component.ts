import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { LibraryService } from '../../core/services/library.service';
import { Book } from '../../core/models/book.model';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, ModalComponent],
  templateUrl: './library.component.html',
  styleUrl: './library.component.css',
})
export class LibraryComponent implements OnInit, OnDestroy {
  searchQuery = signal('');
  selectedCategory = signal<string>('all');
  showAddModal = false;
  newBook: Partial<Book> = {};
  bookCover: File | null = null;
  bookCoverName = '';
  bookFile: File | null = null;
  bookFileName = '';

  readonly currentYear = new Date().getFullYear();

  categories = [
    { value: 'all',           label: 'Toutes les catégories' },
    { value: 'roman',         label: 'Romans' },
    { value: 'science',       label: 'Sciences' },
    { value: 'histoire',      label: 'Histoire' },
    { value: 'mathematiques', label: 'Mathématiques' },
    { value: 'litterature',   label: 'Littérature' },
    { value: 'autre',         label: 'Autre' },
  ];

  constructor(public auth: AuthService, public libraryService: LibraryService) {}

  private coverBlobUrls = new Map<string, string>();

  ngOnInit() {
    this.libraryService.load().subscribe(() => this.loadCovers());
  }

  ngOnDestroy() {
    for (const url of this.coverBlobUrls.values()) {
      URL.revokeObjectURL(url);
    }
  }

  private loadCovers() {
    for (const book of this.libraryService.getAll()) {
      if (book.coverUrl && !this.coverBlobUrls.has(book.id)) {
        this.libraryService.getCover(book.id).subscribe(blob => {
          this.coverBlobUrls.set(book.id, URL.createObjectURL(blob));
        });
      }
    }
  }

  getCoverBlobUrl(bookId: string): string | null {
    return this.coverBlobUrls.get(bookId) ?? null;
  }

  get books(): Book[] {
    let books = this.searchQuery()
      ? this.libraryService.search(this.searchQuery())
      : this.libraryService.getAll();
    if (!this.auth.hasRole('admin')) {
      books = books.filter(b => b.status !== 'unavailable');
    }
    if (this.selectedCategory() !== 'all') {
      books = books.filter(b => b.category === this.selectedCategory());
    }
    return books;
  }

  showStatusModal = false;
  pendingStatusBook: Book | null = null;

  openStatusModal(book: Book) {
    this.pendingStatusBook = book;
    this.showStatusModal = true;
  }

  closeStatusModal() {
    this.pendingStatusBook = null;
    this.showStatusModal = false;
  }

  confirmToggleStatus() {
    if (!this.pendingStatusBook) return;
    const next: Book['status'] = this.pendingStatusBook.status === 'available' ? 'unavailable' : 'available';
    this.libraryService.setStatus(this.pendingStatusBook.id, next).subscribe(() => this.closeStatusModal());
  }

  categoryLabel(cat: string): string {
    const map: Record<string, string> = {
      roman: 'Roman', science: 'Science', histoire: 'Histoire',
      mathematiques: 'Maths', litterature: 'Littérature', autre: 'Autre',
    };
    return map[cat] ?? cat;
  }

  getCoverColor(book: Book): string {
    const colors: Record<string, string> = {
      roman: 'cover-roman', science: 'cover-science', histoire: 'cover-histoire',
      mathematiques: 'cover-maths', litterature: 'cover-litterature', autre: 'cover-autre',
    };
    return colors[book.category] ?? 'cover-autre';
  }

  closeAddModal() {
    this.showAddModal = false;
    this.newBook = {};
    this.bookCover = null;
    this.bookCoverName = '';
    this.bookFile = null;
    this.bookFileName = '';
  }

  onBookCoverSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) {
      this.bookCover = input.files[0];
      this.bookCoverName = input.files[0].name;
    }
  }

  onBookFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) {
      this.bookFile = input.files[0];
      this.bookFileName = input.files[0].name;
    }
  }

  addBook() {
    if (!this.newBook.title || !this.newBook.author) return;
    this.libraryService.add({
      title:       this.newBook.title!,
      author:      this.newBook.author!,
      isbn:        this.newBook.isbn ?? '',
      category:    this.newBook.category ?? 'autre',
      description: this.newBook.description ?? '',
      status:      'available',
      year:        this.newBook.year ?? this.currentYear,
    }, this.bookCover ?? undefined, this.bookFile ?? undefined).subscribe(book => {
      this.closeAddModal();
      if (book.coverUrl) {
        this.libraryService.getCover(book.id).subscribe(blob => {
          this.coverBlobUrls.set(book.id, URL.createObjectURL(blob));
        });
      }
    });
  }

  downloadBookFile(book: Book) {
    this.libraryService.downloadFile(book.id).subscribe(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = book.fileUrl ?? book.title;
      a.click();
      URL.revokeObjectURL(url);
    });
  }
}
