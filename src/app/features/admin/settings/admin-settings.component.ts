import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminSettingsService } from '../../../core/services/admin-settings.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent],
  templateUrl: './admin-settings.component.html',
  styleUrl: './admin-settings.component.css',
})
export class AdminSettingsComponent {
  previewUrl = signal<string | null>(null);
  uploading = signal(false);
  success = signal(false);
  error = signal('');
  selectedFile: File | null = null;

  constructor(private adminSettingsService: AdminSettingsService) {}

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    (event.target as HTMLInputElement).value = '';
    if (!file) return;
    this.error.set('');
    if (!file.type.startsWith('image/')) {
      this.error.set('Fichier non supporté. Veuillez choisir une image (PNG, JPG, SVG…).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.error.set('Image trop lourde (max 5 Mo).');
      return;
    }
    this.selectedFile = file;
    const prev = this.previewUrl();
    if (prev) URL.revokeObjectURL(prev);
    this.previewUrl.set(URL.createObjectURL(file));
  }

  clearPreview() {
    const prev = this.previewUrl();
    if (prev) URL.revokeObjectURL(prev);
    this.previewUrl.set(null);
    this.selectedFile = null;
    this.error.set('');
  }

  upload() {
    if (!this.selectedFile) return;
    this.uploading.set(true);
    this.error.set('');
    this.adminSettingsService.uploadLogo(this.selectedFile).subscribe({
      next: () => {
        this.uploading.set(false);
        this.success.set(true);
        setTimeout(() => this.success.set(false), 3000);
      },
      error: () => {
        this.uploading.set(false);
        this.error.set('Erreur lors de l\'upload. Veuillez réessayer.');
      },
    });
  }
}
