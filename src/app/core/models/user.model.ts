export type UserRole = 'student' | 'parent' | 'admin';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  avatar?: string;
  class?: string;
  childId?: string; // for parent role
  phone?: string;
  createdAt: Date;
}