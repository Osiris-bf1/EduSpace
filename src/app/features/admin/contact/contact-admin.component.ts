import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContactMessageService } from '../../../core/services/contact-message.service';
import { ContactMessage } from '../../../core/models/contact-message.model';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';

type Filter = 'all' | 'unread' | 'read';

interface ConfirmState {
  title: string;
  message: string;
  icon: string;
  danger: boolean;
  label: string;
  action: () => void;
}

@Component({
  selector: 'app-contact-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, ConfirmModalComponent],
  templateUrl: './contact-admin.component.html',
  styleUrl: './contact-admin.component.css',
})
export class ContactAdminComponent implements OnInit {
  filter = signal<Filter>('all');
  expandedId = signal<string | null>(null);

  // Reply
  replyText = signal('');
  attachedFiles = signal<File[]>([]);
  replying = signal(false);

  // Confirm
  confirmState = signal<ConfirmState | null>(null);

  constructor(public msgService: ContactMessageService) {}

  ngOnInit() {
    this.msgService.load().subscribe();
  }

  get filtered(): ContactMessage[] {
    const f = this.filter();
    return this.msgService.messages()
      .filter(m => f === 'all' ? true : f === 'unread' ? !m.read : m.read)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  toggle(msg: ContactMessage) {
    if (this.expandedId() === msg.id) {
      this.expandedId.set(null);
      this.replyText.set('');
      this.attachedFiles.set([]);
    } else {
      this.expandedId.set(msg.id);
      this.replyText.set('');
      this.attachedFiles.set([]);
      if (!msg.read) {
        this.msgService.markRead(msg.id).subscribe();
      }
    }
  }

  onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    this.attachedFiles.update(prev => [...prev, ...files]);
    input.value = '';
  }

  removeFile(index: number) {
    this.attachedFiles.update(prev => prev.filter((_, i) => i !== index));
  }

  fileIcon(name: string): string {
    const ext = name.split('.').pop()?.toLowerCase() ?? '';
    if (['jpg','jpeg','png','gif','webp'].includes(ext)) return '🖼️';
    if (ext === 'pdf') return '📄';
    if (['doc','docx'].includes(ext)) return '📝';
    return '📎';
  }

  askReply(id: string) {
    if (!this.replyText().trim()) return;
    const fileCount = this.attachedFiles().length;
    const msg = this.msgService.messages().find(m => m.id === id);
    this.confirmState.set({
      title:   'Envoyer la réponse',
      message: `Envoyer cette réponse par email à ${msg?.name} (${msg?.email}) ?${fileCount ? ` ${fileCount} pièce(s) jointe(s) incluse(s).` : ''}`,
      icon:    '✉️',
      danger:  false,
      label:   'Envoyer',
      action:  () => this.doReply(id),
    });
  }

  private doReply(id: string) {
    this.replying.set(true);
    this.msgService.reply(id, this.replyText(), this.attachedFiles()).subscribe({
      next: () => {
        this.replying.set(false);
        this.replyText.set('');
        this.attachedFiles.set([]);
        this.expandedId.set(null);
      },
      error: () => this.replying.set(false),
    });
  }

  askDelete(msg: ContactMessage, event: Event) {
    event.stopPropagation();
    this.confirmState.set({
      title:   'Supprimer le message',
      message: `Supprimer définitivement le message de ${msg.name} (${msg.email}) ? Cette action est irréversible.`,
      icon:    '🗑️',
      danger:  true,
      label:   'Supprimer',
      action:  () => this.msgService.delete(msg.id).subscribe(),
    });
  }

  markRead(id: string, event: Event) {
    event.stopPropagation();
    this.msgService.markRead(id).subscribe();
  }

  doConfirm() {
    this.confirmState()?.action();
    this.confirmState.set(null);
  }

  formatDate(d: string): string {
    return new Date(d).toLocaleString('fr-FR', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }
}
