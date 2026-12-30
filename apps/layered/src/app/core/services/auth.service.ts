import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthResponse, Credentials, Registration } from '../models/auth.model';
import { CartService } from './cart.service';
import { NotificationService } from './notification.service';
import { UserService } from './user.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  private readonly cartService = inject(CartService);
  private readonly notifications = inject(NotificationService);

  readonly token = signal<string | null>(null);
  readonly isAuthenticated = computed(() => this.token() !== null);
  readonly isAdmin = computed(() => this.userService.currentUser()?.role === 'admin');

  login(credentials: Credentials): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/login', credentials).pipe(tap((response) => this.startSession(response)));
  }

  register(registration: Registration): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/register', registration).pipe(tap((response) => this.startSession(response)));
  }

  logout(): void {
    this.token.set(null);
    this.userService.currentUser.set(null);
    this.cartService.clear();
    this.router.navigateByUrl('/login');
  }

  private startSession(response: AuthResponse): void {
    this.token.set(response.token);
    this.userService.currentUser.set(response.user);
    this.notifications.show(`Welcome, ${response.user.name}`);
  }
}
