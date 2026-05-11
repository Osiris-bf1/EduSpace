import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Public landing page
  {
    path: '',
    loadComponent: () => import('./features/landing/landing.component').then(m => m.LandingComponent),
  },
  // Login page
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent),
  },
  // Authenticated app area
  {
    path: 'app',
    loadComponent: () => import('./shared/layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
      },
      {
        path: 'schedule',
        loadComponent: () => import('./features/schedule/schedule.component').then(m => m.ScheduleComponent),
      },
      {
        path: 'grades',
        loadComponent: () => import('./features/grades/grades.component').then(m => m.GradesComponent),
      },
      {
        path: 'absences',
        loadComponent: () => import('./features/absences/absences.component').then(m => m.AbsencesComponent),
      },
      {
        path: 'library',
        loadComponent: () => import('./features/library/library.component').then(m => m.LibraryComponent),
      },
      {
        path: 'payments',
        loadComponent: () => import('./features/payments/payments.component').then(m => m.PaymentsComponent),
      },
      {
        path: 'messages',
        loadComponent: () => import('./features/messages/messages.component').then(m => m.MessagesComponent),
      },
      {
        path: 'documents',
        loadComponent: () => import('./features/documents/documents.component').then(m => m.DocumentsComponent),
      },
      {
        path: 'admin/users',
        loadComponent: () => import('./features/admin/users/users.component').then(m => m.AdminUsersComponent),
        canActivate: [adminGuard],
      },
      {
        path: 'admin/landing',
        loadComponent: () => import('./features/admin/landing/landing-admin.component').then(m => m.LandingAdminComponent),
        canActivate: [adminGuard],
      },
      {
        path: 'admin/contact',
        loadComponent: () => import('./features/admin/contact/contact-admin.component').then(m => m.ContactAdminComponent),
        canActivate: [adminGuard],
      },
      {
        path: 'admin/settings',
        loadComponent: () => import('./features/admin/settings/admin-settings.component').then(m => m.AdminSettingsComponent),
        canActivate: [adminGuard],
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
