import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  email = '';
  password = '';
  error = signal('');
  loading = signal(false);
  showPassword = signal(false);

  demoAccounts = [
    { label: 'Élève',  email: 'lucas.martin@ecole.fr',   password: 'eleve123',  color: 'bg-indigo-500', icon: '🎓' },
    { label: 'Parent', email: 'parent.martin@ecole.fr',  password: 'parent123', color: 'bg-emerald-500', icon: '👨‍👩‍👦' },
    { label: 'Admin',  email: 'admin@eduspace.fr',        password: 'Admin123!', color: 'bg-amber-500',   icon: '⚙️' },
  ];

  constructor(private auth: AuthService, private router: Router) {}

  fillDemo(account: { email: string; password: string }) {
    this.email = account.email;
    this.password = account.password;
  }

  login() {
    this.error.set('');
    this.loading.set(true);
    this.auth.login(this.email, this.password).subscribe(result => {
      this.loading.set(false);
      if (result === 'ok') {
        this.router.navigate(['/app/dashboard']);
      } else if (result === 'inactive') {
        this.error.set('Ce compte est désactivé. Contactez l\'administrateur.');
      } else {
        this.error.set('Email ou mot de passe incorrect.');
      }
    });
  }
}
