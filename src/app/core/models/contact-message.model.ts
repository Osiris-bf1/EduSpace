export interface ContactReply {
  id: string;
  content: string;
  files?: { name: string; url: string }[];
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
  replies?: ContactReply[];
}
