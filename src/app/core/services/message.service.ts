import { Injectable } from '@angular/core';
import { Message } from '../models/message.model';

const MOCK_MESSAGES: Message[] = [
  { id: 'm1', senderId: 'adm-1', senderName: 'Administration', senderRole: 'admin', subject: 'Rentrée scolaire 2024-2025', content: 'Chers élèves et parents, nous avons le plaisir de vous accueillir pour cette nouvelle année scolaire. Nous vous souhaitons une excellente année pleine de réussite et d\'apprentissage. Merci de bien prendre connaissance du règlement intérieur disponible dans la section Documents.', type: 'announcement', isRead: true, date: new Date('2024-09-02'), tags: ['important', 'rentrée'] },
  { id: 'm2', senderId: 'adm-1', senderName: 'Administration', senderRole: 'admin', subject: 'Journée pédagogique - 15 Novembre', content: 'Nous vous informons qu\'il n\'y aura pas cours le vendredi 15 novembre en raison d\'une journée pédagogique. Les élèves demi-pensionnaires ne seront pas accueillis à la cantine ce jour-là.', type: 'announcement', isRead: false, date: new Date('2024-11-08'), tags: ['information'] },
  { id: 'm3', senderId: 'adm-1', senderName: 'M. Dupont', senderRole: 'admin', recipientId: 'stu-1', subject: 'Résultats du contrôle de mathématiques', content: 'Bonjour Lucas, je souhaitais vous informer que votre résultat au dernier contrôle de mathématiques est excellent : 16/20. Continuez ainsi ! Je reste disponible si vous avez des questions.', type: 'private', isRead: false, date: new Date('2024-10-07') },
  { id: 'm4', senderId: 'adm-1', senderName: 'Administration', senderRole: 'admin', subject: '⚠️ Réunion parents-professeurs', content: 'Chers parents, la réunion parents-professeurs aura lieu le samedi 25 janvier 2025 de 9h à 12h. Merci de confirmer votre présence sur l\'application avant le 20 janvier.', type: 'announcement', isRead: true, date: new Date('2025-01-10'), tags: ['réunion', 'important'] },
  { id: 'm5', senderId: 'adm-1', senderName: 'Administration', senderRole: 'admin', subject: 'Rappel : paiement cantine novembre', content: 'Nous vous rappelons que le règlement de la cantine du mois de novembre est en retard. Merci de régulariser votre situation au plus vite auprès du secrétariat.', type: 'notification', isRead: false, date: new Date('2024-11-25'), tags: ['paiement', 'urgent'] },
];

@Injectable({ providedIn: 'root' })
export class MessageService {
  getAll(): Message[] {
    return [...MOCK_MESSAGES].sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  getForUser(userId: string): Message[] {
    return this.getAll().filter(m => m.type === 'announcement' || m.type === 'notification' || m.recipientId === userId || m.senderId === userId);
  }

  getUnreadCount(userId: string): number {
    return this.getForUser(userId).filter(m => !m.isRead).length;
  }

  markAsRead(id: string): void {
    const m = MOCK_MESSAGES.find(m => m.id === id);
    if (m) m.isRead = true;
  }

  send(message: Omit<Message, 'id' | 'isRead' | 'date'>): Message {
    const newMsg: Message = { ...message, id: `m-${Date.now()}`, isRead: false, date: new Date() };
    MOCK_MESSAGES.push(newMsg);
    return newMsg;
  }
}
