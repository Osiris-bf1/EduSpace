import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { MessageService } from '../../core/services/message.service';
import { Message } from '../../core/models/message.model';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent],
  templateUrl: './messages.component.html',
  styleUrl: './messages.component.css',
})
export class MessagesComponent implements OnInit {
  selectedMessage = signal<Message | null>(null);
  showCompose = signal(false);
  newMessage = { subject: '', content: '', type: 'announcement' };

  constructor(public auth: AuthService, public messageService: MessageService) {}

  ngOnInit() {
    this.messageService.load().subscribe();
  }

  get messages(): Message[] {
    const user = this.auth.currentUser();
    if (!user) return [];
    return this.messageService.getForUser(user.id);
  }

  get unreadCount(): number {
    const user = this.auth.currentUser();
    return user ? this.messageService.getUnreadCount(user.id) : 0;
  }

  select(msg: Message) {
    this.selectedMessage.set(msg);
    this.messageService.markAsRead(msg.id).subscribe();
  }

  send() {
    const user = this.auth.currentUser();
    if (!user || !this.newMessage.subject || !this.newMessage.content) return;
    this.messageService.send({
      senderId:   user.id,
      senderName: `${user.firstName} ${user.lastName}`,
      senderRole: user.role,
      subject:    this.newMessage.subject,
      content:    this.newMessage.content,
      type:       this.newMessage.type as Message['type'],
    }).subscribe(() => {
      this.newMessage = { subject: '', content: '', type: 'announcement' };
      this.showCompose.set(false);
    });
  }

  typeBadge(type: string): string {
    const map: Record<string, string> = { announcement: 'badge-primary', private: 'badge-info', notification: 'badge-warning' };
    return map[type] ?? 'badge-info';
  }

  typeLabel(type: string): string {
    const map: Record<string, string> = { announcement: 'Annonce', private: 'Message privé', notification: 'Notification' };
    return map[type] ?? type;
  }

  formatDate(d: Date | string): string {
    const date = new Date(d);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    if (diff < 86400000) return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  }

  formatFullDate(d: Date | string): string {
    return new Date(d).toLocaleDateString('fr-FR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }
}
