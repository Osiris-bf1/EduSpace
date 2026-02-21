import { Injectable } from '@angular/core';
import { Document, DocumentAccess } from '../models/document.model';

const MOCK_DOCUMENTS: Document[] = [
  { id: 'd1', title: 'Règlement intérieur 2024-2025', description: 'Le règlement intérieur de l\'établissement à consulter obligatoirement.', category: 'reglement', access: ['student', 'parent', 'admin'], uploadedBy: 'Administration', uploadedAt: new Date('2024-09-01'), fileType: 'PDF', fileSize: '2.4 MB' },
  { id: 'd2', title: 'Bulletin de notes - Trimestre 1', description: 'Bulletin scolaire officiel du premier trimestre 2024-2025.', category: 'bulletin', access: ['student', 'parent', 'admin'], uploadedBy: 'Administration', uploadedAt: new Date('2024-12-20'), fileType: 'PDF', fileSize: '1.1 MB', studentId: 'stu-1', period: 'Trimestre 1' },
  { id: 'd3', title: 'Certificat de scolarité', description: 'Certificat de scolarité pour l\'année 2024-2025.', category: 'certificat', access: ['student', 'parent', 'admin'], uploadedBy: 'Secrétariat', uploadedAt: new Date('2024-09-05'), fileType: 'PDF', fileSize: '0.3 MB', studentId: 'stu-1' },
  { id: 'd4', title: 'Autorisation sortie scolaire - Rome', description: 'Formulaire d\'autorisation parentale pour le voyage à Rome.', category: 'autorisation', access: ['parent', 'admin'], uploadedBy: 'M. Moreau', uploadedAt: new Date('2024-12-01'), fileType: 'PDF', fileSize: '0.5 MB' },
  { id: 'd5', title: 'Calendrier scolaire 2024-2025', description: 'Calendrier officiel de l\'académie avec les dates des vacances et des examens.', category: 'autre', access: ['student', 'parent', 'admin'], uploadedBy: 'Administration', uploadedAt: new Date('2024-09-01'), fileType: 'PDF', fileSize: '0.8 MB' },
  { id: 'd6', title: 'Rapport administratif annuel', description: 'Rapport interne de l\'établissement (accès réservé à l\'administration).', category: 'autre', access: ['admin'], uploadedBy: 'Direction', uploadedAt: new Date('2024-07-01'), fileType: 'PDF', fileSize: '5.2 MB' },
];

@Injectable({ providedIn: 'root' })
export class DocumentService {
  getForRole(role: DocumentAccess): Document[] {
    return MOCK_DOCUMENTS.filter(d => d.access.includes(role) || d.access.includes('all'));
  }

  getAll(): Document[] {
    return MOCK_DOCUMENTS;
  }

  add(doc: Omit<Document, 'id'>): Document {
    const newDoc = { ...doc, id: `d-${Date.now()}` };
    MOCK_DOCUMENTS.push(newDoc);
    return newDoc;
  }

  delete(id: string): void {
    const i = MOCK_DOCUMENTS.findIndex(d => d.id === id);
    if (i !== -1) MOCK_DOCUMENTS.splice(i, 1);
  }
}
