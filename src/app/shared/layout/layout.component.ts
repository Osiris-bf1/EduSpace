import { Component, OnInit, signal, computed, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { MessageService } from '../../core/services/message.service';
import { ContactMessageService } from '../../core/services/contact-message.service';
import { filter } from 'rxjs/operators';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles: string[];
  group?: string;
  badge?: () => number;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css',
})
export class LayoutComponent implements OnInit {
  sidebarOpen = signal(false);
  currentRoute = signal('');
  collapsedGroups = signal<Set<string>>(new Set());

  navItems: NavItem[] = [
    { label: 'Tableau de bord', icon: '🏠', route: '/app/dashboard',        roles: ['student', 'parent', 'admin', 'teacher'] },
    { label: 'Emploi du temps', icon: '📅', route: '/app/schedule',         roles: ['student', 'parent', 'admin', 'teacher'], group: 'Scolarité' },
    { label: 'Notes',           icon: '📊', route: '/app/grades',           roles: ['student', 'parent', 'admin', 'teacher'], group: 'Scolarité' },
    { label: 'Absences',        icon: '📋', route: '/app/absences',         roles: ['student', 'parent', 'admin'], group: 'Scolarité' },
    { label: 'Bibliothèque',    icon: '📚', route: '/app/library',          roles: ['student', 'admin'],           group: 'Ressources' },
    { label: 'Documents',       icon: '📄', route: '/app/documents',        roles: ['student', 'parent', 'admin'], group: 'Ressources' },
    { label: 'Paiements',       icon: '💳', route: '/app/payments',         roles: ['student', 'parent', 'admin'], group: 'Finance' },
    { label: 'Messagerie',      icon: '✉️', route: '/app/messages',         roles: ['student', 'parent', 'admin', 'teacher'], group: 'Communication', badge: () => this.unreadCount() },
    { label: 'Utilisateurs',    icon: '👥', route: '/app/admin/users',      roles: ['admin'], group: 'Administration' },
    { label: 'Portail public',  icon: '🌐', route: '/app/admin/landing',    roles: ['admin'], group: 'Administration' },
    { label: 'Messages',        icon: '📬', route: '/app/admin/contact',    roles: ['admin'], group: 'Administration', badge: () => this.contactUnreadCount() },
    { label: 'Paramètres',      icon: '⚙️', route: '/app/admin/settings',  roles: ['admin'], group: 'Administration' },
  ];

  constructor(
    public auth: AuthService,
    private messageService: MessageService,
    private contactMessageService: ContactMessageService,
    private router: Router,
  ) {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e: any) => {
      this.currentRoute.set(e.urlAfterRedirects);
      this.sidebarOpen.set(false);
    });
  }

  ngOnInit() {
    this.messageService.load().subscribe();
    if (this.auth.hasRole('admin')) {
      this.contactMessageService.load().subscribe();
    }
  }

  contactUnreadCount = computed(() => this.contactMessageService.unreadCount());

  unreadCount = computed(() => {
    const user = this.auth.currentUser();
    if (!user) return 0;
    return this.messageService.getUnreadCount(user.id);
  });

  toggleGroup(label: string) {
    this.collapsedGroups.update(set => {
      const next = new Set(set);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  }

  isGroupOpen(label: string): boolean {
    return !this.collapsedGroups().has(label);
  }

  get groupedNav(): NavGroup[] {
    const role = this.auth.role;
    if (!role) return [];
    const filtered = this.navItems.filter(n => n.roles.includes(role));
    const map = new Map<string, NavGroup>();
    const groups: NavGroup[] = [];
    for (const item of filtered) {
      const key = item.group ?? '';
      if (!map.has(key)) {
        const g: NavGroup = { label: key, items: [] };
        map.set(key, g);
        groups.push(g);
      }
      map.get(key)!.items.push(item);
    }
    return groups;
  }

  get userInitials(): string {
    const u = this.auth.currentUser();
    if (!u) return '?';
    return `${u.firstName[0]}${u.lastName[0]}`.toUpperCase();
  }

  get roleLabel(): string {
    const map: Record<string, string> = { student: 'Élève', parent: 'Parent', admin: 'Administrateur', teacher: 'Professeur' };
    return map[this.auth.role ?? ''] ?? '';
  }

  get roleColor(): string {
    const map: Record<string, string> = { student: 'bg-indigo-500', parent: 'bg-emerald-500', admin: 'bg-amber-500', teacher: 'bg-violet-500' };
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
