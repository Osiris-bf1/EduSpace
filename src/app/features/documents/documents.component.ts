import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { DocumentService } from '../../core/services/document.service';
import { Document, DocumentAccess, DocumentCategory } from '../../core/models/document.model';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent],
  templateUrl: './documents.component.html',
  styleUrl: './documents.component.css',
})
export class DocumentsComponent implements OnInit {
  showAddForm = false;
  newDoc: Partial<Document> & { accessStr?: string } = {};
  selectedCategory = 'all';

  categories: { value: DocumentCategory | 'all'; label: string }[] = [
    { value: 'all',         label: 'Tous les documents' },
    { value: 'bulletin',    label: 'Bulletins de notes' },
    { value: 'certificat',  label: 'Certificats' },
    { value: 'autorisation',label: 'Autorisations' },
    { value: 'reglement',   label: 'Règlements' },
    { value: 'autre',       label: 'Autres' },
  ];

  constructor(public auth: AuthService, public documentService: DocumentService) {}

  ngOnInit() {
    this.documentService.load().subscribe();
  }

  get role(): DocumentAccess {
    const role = this.auth.role;
    if (role === 'student') return 'student';
    if (role === 'parent') return 'parent';
    return 'admin';
  }

  get documents(): Document[] {
    const docs = this.auth.hasRole('admin')
      ? this.documentService.getAll()
      : this.documentService.getForRole(this.role);
    if (this.selectedCategory === 'all') return docs;
    return docs.filter(d => d.category === this.selectedCategory);
  }

  categoryLabel(cat: string): string {
    const map: Record<string, string> = {
      bulletin: 'Bulletin', certificat: 'Certificat',
      autorisation: 'Autorisation', reglement: 'Règlement', autre: 'Autre',
    };
    return map[cat] ?? cat;
  }

  categoryBadge(cat: string): string {
    const map: Record<string, string> = {
      bulletin: 'badge-primary', certificat: 'badge-success',
      autorisation: 'badge-warning', reglement: 'badge-info', autre: 'badge-info',
    };
    return map[cat] ?? 'badge-info';
  }

  categoryIcon(cat: string): string {
    const map: Record<string, string> = {
      bulletin: '📊', certificat: '🏆', autorisation: '✅', reglement: '📋', autre: '📄',
    };
    return map[cat] ?? '📄';
  }

  fileTypeIcon(type?: string): string {
    if (!type) return '📄';
    if (type === 'PDF') return '📕';
    if (type.includes('image')) return '🖼️';
    return '📄';
  }

  addDocument() {
    if (!this.newDoc.title || !this.newDoc.category) return;
    const access: DocumentAccess[] = (this.newDoc.accessStr ?? 'all').split(',') as DocumentAccess[];
    const user = this.auth.currentUser();
    this.documentService.add({
      title:       this.newDoc.title!,
      description: this.newDoc.description ?? '',
      category:    this.newDoc.category as DocumentCategory,
      access,
      uploadedBy:  user ? `${user.firstName} ${user.lastName}` : 'Admin',
      uploadedAt:  new Date(),
      fileType:    'PDF',
      fileSize:    '0.5 MB',
    }).subscribe(() => {
      this.newDoc = {};
      this.showAddForm = false;
    });
  }

  deleteDocument(id: string) {
    this.documentService.delete(id).subscribe();
  }

  formatDate(d: Date | string): string {
    return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}
