import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  template: `
    <h1>Log in</h1>
    <form class="card" (ngSubmit)="submit()">
      <label>Email <input name="email" [(ngModel)]="email" data-testid="email" /></label>
      <label>Password <input name="password" type="password" [(ngModel)]="password" data-testid="password" /></label>
      @if (error()) { <p class="error" data-testid="login-error">{{ error() }}</p> }
      <button data-testid="submit-login">Log in</button> <a routerLink="/register">Register</a>
    </form>
  `,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected email = '';
  protected password = '';
  protected readonly error = signal('');

  submit(): void {
    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: () => this.router.navigateByUrl('/catalog'),
      error: (err) => this.error.set(err.error.message),
    });
  }
}
