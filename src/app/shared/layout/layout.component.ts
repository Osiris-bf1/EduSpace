import { Component, signal, computed, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { MessageService } from '../../core/services/message.service';
import { filter } from 'rxjs/operators';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles: string[];
  badge?: () => number;
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css',
})
export class LayoutComponent {
  sidebarOpen = signal(false);
  currentRoute = signal('');

  navItems: NavItem[] = [
    { label: 'Tableau de bord', icon: '🏠', route: '/app/dashboard', roles: ['student', 'parent', 'admin'] },
    { label: 'Emploi du temps', icon: '📅', route: '/app/schedule', roles: ['student', 'parent', 'admin'] },
    { label: 'Notes', icon: '📊', route: '/app/grades', roles: ['student', 'parent', 'admin'] },
    { label: 'Absences', icon: '📋', route: '/app/absences', roles: ['student', 'parent', 'admin'] },
    { label: 'Bibliothèque', icon: '📚', route: '/app/library', roles: ['student', 'admin'] },
    { label: 'Paiements', icon: '💳', route: '/app/payments', roles: ['student', 'parent', 'admin'] },
    { label: 'Messagerie', icon: '✉️', route: '/app/messages', roles: ['student', 'parent', 'admin'], badge: () => this.unreadCount() },
    { label: 'Documents', icon: '📄', route: '/app/documents', roles: ['student', 'parent', 'admin'] },
    { label: 'Utilisateurs', icon: '👥', route: '/app/admin/users', roles: ['admin'] },
    { label: 'Portail public', icon: '🌐', route: '/app/admin/landing', roles: ['admin'] },
  ];

  constructor(
    public auth: AuthService,
    private messageService: MessageService,
    private router: Router
  ) {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e: any) => {
      this.currentRoute.set(e.urlAfterRedirects);
      this.sidebarOpen.set(false);
    });
  }

  unreadCount = computed(() => {
    const user = this.auth.currentUser();
    if (!user) return 0;
    return this.messageService.getUnreadCount(user.id);
  });

  get filteredNav(): NavItem[] {
    const role = this.auth.role;
    if (!role) return [];
    return this.navItems.filter(n => n.roles.includes(role));
  }

  get userInitials(): string {
    const u = this.auth.currentUser();
    if (!u) return '?';
    return `${u.firstName[0]}${u.lastName[0]}`.toUpperCase();
  }

  get roleLabel(): string {
    const map: Record<string, string> = { student: 'Élève', parent: 'Parent', admin: 'Administrateur' };
    return map[this.auth.role ?? ''] ?? '';
  }

  get roleColor(): string {
    const map: Record<string, string> = { student: 'bg-indigo-500', parent: 'bg-emerald-500', admin: 'bg-amber-500' };
    return map[this.auth.role ?? ''] ?? 'bg-gray-500';
  }

  isActive(route: string): boolean {
    return this.currentRoute() === route || this.currentRoute().startsWith(route + '/');
  }

  toggleSidebar() {
    this.sidebarOpen.update(v => !v);
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.sidebarOpen.set(false);
  }

  logout() {
    this.auth.logout();
  }
}
