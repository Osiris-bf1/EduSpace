import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { User, UserRole } from '../../../core/models/user.model';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.component.html',
  styleUrl: './users.component.css',
})
export class AdminUsersComponent {
  showAddForm = signal(false);
  searchQuery = signal('');
  filterRole = signal<UserRole | 'all'>('all');
  newUser: Partial<User> = {};

  constructor(public auth: AuthService) {}

  get users(): User[] {
    return this.auth.getAllUsers().filter(u => {
      const matchSearch = !this.searchQuery() ||
        `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(this.searchQuery().toLowerCase());
      const matchRole = this.filterRole() === 'all' || u.role === this.filterRole();
      return matchSearch && matchRole;
    });
  }

  roleLabel(role: string): string {
    const map: Record<string, string> = { student: 'Élève', parent: 'Parent', admin: 'Administrateur' };
    return map[role] ?? role;
  }

  roleBadge(role: string): string {
    const map: Record<string, string> = { student: 'badge-primary', parent: 'badge-success', admin: 'badge-warning' };
    return map[role] ?? 'badge-info';
  }

  roleAvatar(role: string): string {
    const map: Record<string, string> = { student: '🎓', parent: '👨‍👩‍👦', admin: '⚙️' };
    return map[role] ?? '👤';
  }

  getAvatarColor(role: string): string {
    const map: Record<string, string> = { student: 'bg-indigo-500', parent: 'bg-emerald-500', admin: 'bg-amber-500' };
    return map[role] ?? 'bg-gray-500';
  }

  addUser() {
    if (!this.newUser.firstName || !this.newUser.email || !this.newUser.role) return;
    this.auth.addUser({
      firstName: this.newUser.firstName!,
      lastName: this.newUser.lastName ?? '',
      email: this.newUser.email!,
      role: this.newUser.role as UserRole,
      class: this.newUser.class,
      phone: this.newUser.phone,
    });
    this.newUser = {};
    this.showAddForm.set(false);
  }

  deleteUser(id: string) {
    if (id === this.auth.currentUser()?.id) return; // Can't delete yourself
    this.auth.deleteUser(id);
  }

  get stats() {
    const all = this.auth.getAllUsers();
    return {
      students: all.filter(u => u.role === 'student').length,
      parents: all.filter(u => u.role === 'parent').length,
      admins: all.filter(u => u.role === 'admin').length,
    };
  }

  formatDate(d: Date | string): string {
    return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  }
}
