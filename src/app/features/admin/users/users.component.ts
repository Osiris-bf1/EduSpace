import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { SchoolClassService } from '../../../core/services/school-class.service';
import { User, UserRole } from '../../../core/models/user.model';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';

type Tab = 'users' | 'classes' | 'import';

interface ImportRow {
  firstName: string;
  lastName: string;
  phone?: string;
  email: string;
  importStatus: 'ok' | 'duplicate';
}

interface ConfirmState {
  title: string;
  message: string;
  icon: string;
  danger: boolean;
  label: string;
  action: () => void;
}

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, ConfirmModalComponent, ModalComponent],
  templateUrl: './users.component.html',
  styleUrl: './users.component.css',
})
export class AdminUsersComponent implements OnInit {
  activeTab = signal<Tab>('users');

  // ── Users tab
  showAddForm = signal(false);
  searchQuery = signal('');
  filterRole = signal<UserRole | 'all'>('all');
  newUser: Partial<User> = {};

  // ── Edit user
  editingUser = signal<User | null>(null);
  editDraft: Partial<User> = {};

  // ── Confirm modal (unique instance réutilisée)
  confirmState = signal<ConfirmState | null>(null);

  // ── Classes tab
  newClassName = '';
  classError = '';

  // ── Import tab
  selectedClass = signal('');
  importRows = signal<ImportRow[]>([]);
  importFileName = '';
  importError = '';
  importDone = signal(false);
  importedCount = 0;

  constructor(public auth: AuthService, public classService: SchoolClassService) {}

  ngOnInit() {
    this.auth.loadUsers().subscribe();
    this.classService.load().subscribe();
  }

  // ── Users ────────────────────────────────────────────────────────────────

  get users(): User[] {
    return this.auth.getAllUsers().filter(u => {
      const matchSearch = !this.searchQuery() ||
        `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(this.searchQuery().toLowerCase());
      const matchRole = this.filterRole() === 'all' || u.role === this.filterRole();
      return matchSearch && matchRole;
    });
  }

  get stats() {
    const all = this.auth.getAllUsers();
    return {
      students: all.filter(u => u.role === 'student').length,
      parents:  all.filter(u => u.role === 'parent').length,
      admins:   all.filter(u => u.role === 'admin').length,
      teachers: all.filter(u => u.role === 'teacher').length,
    };
  }

  roleLabel(role: string): string {
    const map: Record<string, string> = { student: 'Élève', parent: 'Parent', admin: 'Administrateur', teacher: 'Professeur' };
    return map[role] ?? role;
  }

  roleBadge(role: string): string {
    const map: Record<string, string> = { student: 'badge-primary', parent: 'badge-success', admin: 'badge-warning', teacher: 'badge-info' };
    return map[role] ?? 'badge-info';
  }

  roleAvatar(role: string): string {
    const map: Record<string, string> = { student: '🎓', parent: '👨‍👩‍👦', admin: '⚙️', teacher: '🧑‍🏫' };
    return map[role] ?? '👤';
  }

  formatDate(d: Date | string | undefined): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  askAddUser() {
    if (!this.newUser.firstName || !this.newUser.lastName || !this.newUser.role) return;
    this.confirmState.set({
      title:   'Créer le compte',
      message: `Créer un compte ${this.roleLabel(this.newUser.role)} pour ${this.newUser.firstName} ${this.newUser.lastName} ?`,
      icon:    '👤',
      danger:  false,
      label:   'Créer',
      action:  () => this.addUser(),
    });
  }

  private addUser() {
    const email = this.newUser.email?.trim() ||
      this.auth.generateEmail(this.newUser.firstName!, this.newUser.lastName!);
    this.auth.addUser({
      firstName: this.newUser.firstName!,
      lastName:  this.newUser.lastName!,
      email,
      role:   this.newUser.role as UserRole,
      status: 'active',
      class:  this.newUser.class,
      phone:  this.newUser.phone,
    }).subscribe(() => {
      this.newUser = {};
      this.showAddForm.set(false);
    });
  }

  // ── Edit ─────────────────────────────────────────────────────────────────

  openEdit(user: User) {
    this.editingUser.set(user);
    this.editDraft = { ...user };
  }

  askSaveEdit() {
    const user = this.editingUser();
    if (!user || !this.editDraft.firstName?.trim() || !this.editDraft.lastName?.trim()) return;
    this.confirmState.set({
      title:   'Enregistrer les modifications',
      message: `Enregistrer les modifications apportées au compte de ${this.editDraft.firstName} ${this.editDraft.lastName} ?`,
      icon:    '💾',
      danger:  false,
      label:   'Enregistrer',
      action:  () => this.saveEdit(),
    });
  }

  private saveEdit() {
    const user = this.editingUser();
    if (!user) return;
    this.auth.updateUser(user.id, {
      firstName: this.editDraft.firstName,
      lastName:  this.editDraft.lastName,
      email:     this.editDraft.email,
      role:      this.editDraft.role as UserRole,
      class:     this.editDraft.class,
      phone:     this.editDraft.phone,
    }).subscribe(() => this.editingUser.set(null));
  }

  // ── Confirm helpers ───────────────────────────────────────────────────────

  askDelete(user: User) {
    this.confirmState.set({
      title:   'Supprimer le compte',
      message: `Supprimer définitivement le compte de ${user.firstName} ${user.lastName} (${user.email}) ? Cette action est irréversible.`,
      icon:    '🗑️',
      danger:  true,
      label:   'Supprimer',
      action:  () => this.auth.deleteUser(user.id).subscribe(),
    });
  }

  askToggleStatus(user: User) {
    const deactivate = user.status === 'active';
    this.confirmState.set({
      title:   deactivate ? 'Désactiver le compte' : 'Réactiver le compte',
      message: deactivate
        ? `Désactiver le compte de ${user.firstName} ${user.lastName} ? L'utilisateur ne pourra plus se connecter.`
        : `Réactiver le compte de ${user.firstName} ${user.lastName} ?`,
      icon:    deactivate ? '🚫' : '✅',
      danger:  deactivate,
      label:   deactivate ? 'Désactiver' : 'Réactiver',
      action:  () => this.auth.toggleStatus(user.id).subscribe(),
    });
  }

  askRemoveClass(name: string) {
    this.confirmState.set({
      title:   'Supprimer la classe',
      message: `Supprimer la classe "${name}" ? Les élèves assignés à cette classe ne seront pas supprimés, mais leur classe deviendra vide.`,
      icon:    '🏫',
      danger:  true,
      label:   'Supprimer',
      action:  () => this.classService.removeClass(name).subscribe(),
    });
  }

  askConfirmImport() {
    if (!this.selectedClass() || this.importReadyCount === 0) return;
    this.confirmState.set({
      title:   'Confirmer l\'import',
      message: `Créer ${this.importReadyCount} compte${this.importReadyCount > 1 ? 's' : ''} élève dans la classe "${this.selectedClass()}" ? Un mot de passe par défaut (Bienvenue1!) sera attribué à chaque compte.`,
      icon:    '📥',
      danger:  false,
      label:   `Importer ${this.importReadyCount} élève${this.importReadyCount > 1 ? 's' : ''}`,
      action:  () => this.runImport(),
    });
  }

  doConfirm() {
    this.confirmState()?.action();
    this.confirmState.set(null);
  }

  // ── Classes ──────────────────────────────────────────────────────────────

  addClass() {
    if (!this.newClassName.trim()) {
      this.classError = 'Le nom ne peut pas être vide.';
      return;
    }
    this.classService.addClass(this.newClassName).subscribe({
      next: () => { this.classError = ''; this.newClassName = ''; },
      error: () => { this.classError = 'Cette classe existe déjà ou le nom est invalide.'; },
    });
  }

  // ── Import ───────────────────────────────────────────────────────────────

  downloadTemplate() {
    const sep = ';';
    const header = ['Prénom', 'Nom', 'Téléphone'].join(sep);
    const blob = new Blob(['﻿' + header + '\r\n'], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'modele_import_eleves.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.importFileName = file.name;
    this.importError = '';
    this.importRows.set([]);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const rows = this.parseCsv(text);
      if (rows.length === 0) {
        this.importError = 'Aucune ligne valide détectée. Vérifiez le format du fichier.';
      }
      this.importRows.set(rows);
    };
    reader.readAsText(file, 'UTF-8');
    input.value = '';
  }

  private parseCsv(text: string): ImportRow[] {
    const lines = text.split(/\r?\n/).filter(l => l.trim());
    if (lines.length === 0) return [];
    const sep = lines[0].includes(';') ? ';' : ',';
    const first = lines[0].split(sep).map(c => c.trim().toLowerCase().replace(/"/g, '').replace(/^﻿/, ''));
    const HEADER_WORDS = new Set(['prénom', 'prenom', 'firstname', 'first name', 'nom', 'name', 'lastname', 'last name']);
    const isHeader = HEADER_WORDS.has(first[0]) || HEADER_WORDS.has(first[1]);
    const usedEmails = new Set<string>();
    return lines
      .slice(isHeader ? 1 : 0)
      .map(line => {
        const cols = line.split(sep).map(c => c.trim().replace(/^"|"$/g, ''));
        const firstName = cols[0] ?? '';
        const lastName  = cols[1] ?? '';
        if (!firstName || !lastName) return null;
        const phone = cols[2]?.replace(/\s/g, '') || undefined;
        const email = this.auth.generateEmail(firstName, lastName, usedEmails);
        usedEmails.add(email);
        const isDup = this.auth.getAllUsers().some(u => u.email === email);
        return { firstName, lastName, phone, email, importStatus: isDup ? 'duplicate' : 'ok' } as ImportRow;
      })
      .filter((r): r is ImportRow => r !== null);
  }

  get importReadyCount(): number {
    return this.importRows().filter(r => r.importStatus === 'ok').length;
  }

  private runImport() {
    const toImport = this.importRows()
      .filter(r => r.importStatus === 'ok')
      .map(r => ({ firstName: r.firstName, lastName: r.lastName, email: r.email, phone: r.phone, class: this.selectedClass() }));
    this.auth.bulkAddStudents(toImport).subscribe(created => {
      this.importedCount = created.length;
      this.importDone.set(true);
      this.importRows.set([]);
    });
  }

  resetImport() {
    this.selectedClass.set('');
    this.importRows.set([]);
    this.importFileName = '';
    this.importError = '';
    this.importDone.set(false);
    this.importedCount = 0;
  }
}
