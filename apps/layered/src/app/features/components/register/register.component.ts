import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  imports: [FormsModule],
  template: `
    <h1>Register</h1>
    <form class="card" (ngSubmit)="submit()">
      <label>Name <input name="name" [(ngModel)]="name" data-testid="name" /></label>
      <label>Email <input name="email" [(ngModel)]="email" data-testid="email" /></label>
      <label>Password <input name="password" type="password" [(ngModel)]="password" data-testid="password" /></label>
      <button data-testid="submit-register">Create account</button>
    </form>
  `,
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected name = '';
  protected email = '';
  protected password = '';

  submit(): void {
    this.auth
      .register({ name: this.name, email: this.email, password: this.password })
      .subscribe(() => this.router.navigateByUrl('/users/profile'));
  }
}
