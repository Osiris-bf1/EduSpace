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

  // Demo accounts for easy access
  demoAccounts = [
    { label: 'Élève', email: 'lucas.martin@ecole.fr', password: 'eleve123', color: 'bg-indigo-500', icon: '🎓' },
    { label: 'Parent', email: 'marie.martin@email.fr', password: 'parent123', color: 'bg-emerald-500', icon: '👨‍👩‍👦' },
    { label: 'Admin', email: 'admin@ecole.fr', password: 'admin123', color: 'bg-amber-500', icon: '⚙️' },
  ];

  constructor(private auth: AuthService, private router: Router) {}

  fillDemo(account: { email: string; password: string }) {
    this.email = account.email;
    this.password = account.password;
  }

  login() {
    this.error.set('');
    this.loading.set(true);
    setTimeout(() => {
      const ok = this.auth.login(this.email, this.password);
      this.loading.set(false);
      if (ok) {
        this.router.navigate(['/app/dashboard']);
      } else {
        this.error.set('Email ou mot de passe incorrect. Utilisez un compte de démonstration.');
      }
    }, 600);
  }
}
