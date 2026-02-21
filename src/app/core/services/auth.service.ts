import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { User, UserRole } from '../models/user.model';

const MOCK_USERS: User[] = [
  {
    id: 'stu-1',
    firstName: 'Lucas',
    lastName: 'Martin',
    email: 'lucas.martin@ecole.fr',
    role: 'student',
    class: 'Terminale B',
    phone: '06 12 34 56 78',
    createdAt: new Date('2023-09-01'),
  },
  {
    id: 'par-1',
    firstName: 'Marie',
    lastName: 'Martin',
    email: 'marie.martin@email.fr',
    role: 'parent',
    childId: 'stu-1',
    phone: '06 98 76 54 32',
    createdAt: new Date('2023-09-01'),
  },
  {
    id: 'adm-1',
    firstName: 'Sophie',
    lastName: 'Lefebvre',
    email: 'admin@ecole.fr',
    role: 'admin',
    phone: '01 23 45 67 89',
    createdAt: new Date('2020-01-01'),
  },
];

const MOCK_CREDENTIALS: Record<string, string> = {
  'lucas.martin@ecole.fr': 'eleve123',
  'marie.martin@email.fr': 'parent123',
  'admin@ecole.fr': 'admin123',
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUserSignal = signal<User | null>(null);
  readonly currentUser = this.currentUserSignal.asReadonly();

  constructor(private router: Router) {
    const stored = localStorage.getItem('currentUser');
    if (stored) {
      this.currentUserSignal.set(JSON.parse(stored));
    }
  }

  login(email: string, password: string): boolean {
    const expectedPassword = MOCK_CREDENTIALS[email];
    if (!expectedPassword || expectedPassword !== password) return false;
    const user = MOCK_USERS.find(u => u.email === email);
    if (!user) return false;
    this.currentUserSignal.set(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    return true;
  }

  logout(): void {
    this.currentUserSignal.set(null);
    localStorage.removeItem('currentUser');
    this.router.navigate(['/login']);
  }

  get isLoggedIn(): boolean {
    return this.currentUserSignal() !== null;
  }

  get role(): UserRole | null {
    return this.currentUserSignal()?.role ?? null;
  }

  hasRole(...roles: UserRole[]): boolean {
    const user = this.currentUserSignal();
    if (!user) return false;
    return roles.includes(user.role);
  }

  getAllUsers(): User[] {
    return MOCK_USERS;
  }

  getStudents(): User[] {
    return MOCK_USERS.filter(u => u.role === 'student');
  }

  addUser(user: Omit<User, 'id' | 'createdAt'>): User {
    const newUser: User = {
      ...user,
      id: `usr-${Date.now()}`,
      createdAt: new Date(),
    };
    MOCK_USERS.push(newUser);
    MOCK_CREDENTIALS[user.email] = 'Bienvenue1!';
    return newUser;
  }

  deleteUser(id: string): void {
    const index = MOCK_USERS.findIndex(u => u.id === id);
    if (index !== -1) MOCK_USERS.splice(index, 1);
  }
}
