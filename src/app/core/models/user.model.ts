export type UserRole = 'student' | 'parent' | 'admin';
export type UserStatus = 'active' | 'inactive';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  avatar?: string;
  class?: string;
  childId?: string; // for parent role
  phone?: string;
  createdAt: Date;
}