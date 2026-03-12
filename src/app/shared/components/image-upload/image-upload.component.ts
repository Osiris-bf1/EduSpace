import {
  Component, Input, Output, EventEmitter,
  signal, HostListener, ElementRef, ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-image-upload',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './image-upload.component.html',
  styleUrl: './image-upload.component.css',
})
export class ImageUploadComponent {
  @Input() imageUrl: string | undefined | null = null;
  @Input() label = 'Image';
  @Input() hint = 'Cliquez ou glissez une image ici';
  @Input() aspectRatio: 'wide' | 'square' | 'thumb' = 'wide';

  @Output() imageChange = new EventEmitter<string | null>();

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  isDragging = signal(false);
  error = signal('');

  openPicker() {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.processFile(file);
    // reset so same file can be re-selected
    (event.target as HTMLInputElement).value = '';
  }

  @HostListener('dragover', ['$event'])
  onDragOver(e: DragEvent) {
    e.preventDefault();
    this.isDragging.set(true);
  }

  @HostListener('dragleave', ['$event'])
  onDragLeave(e: DragEvent) {
    e.preventDefault();
    this.isDragging.set(false);
  }

  @HostListener('drop', ['$event'])
  onDrop(e: DragEvent) {
    e.preventDefault();
    this.isDragging.set(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) this.processFile(file);
  }

  private processFile(file: File) {
    this.error.set('');
    if (!file.type.startsWith('image/')) {
      this.error.set('Fichier non supporté. Veuillez choisir une image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.error.set('Image trop lourde (max 5 Mo).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => this.imageChange.emit(reader.result as string);
    reader.readAsDataURL(file);
  }

  remove(e: MouseEvent) {
    e.stopPropagation();
    this.imageChange.emit(null);
  }
}
