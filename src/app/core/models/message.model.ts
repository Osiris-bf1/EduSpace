export type MessageType = 'announcement' | 'private' | 'notification';

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  recipientId?: string;
  recipientIds?: string[];
  subject: string;
  content: string;
  type: MessageType;
  isRead: boolean;
  date: Date;
  attachments?: string[];
  tags?: string[];
}
