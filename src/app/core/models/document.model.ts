export type DocumentCategory = 'bulletin' | 'certificat' | 'autorisation' | 'reglement' | 'autre';
export type DocumentAccess = 'student' | 'parent' | 'admin' | 'all';

export interface Document {
  id: string;
  title: string;
  description: string;
  category: DocumentCategory;
  access: DocumentAccess[];
  fileUrl?: string;
  fileSize?: string;
  fileType?: string;
  uploadedBy: string;
  uploadedAt: Date;
  studentId?: string;
  period?: string;
}
