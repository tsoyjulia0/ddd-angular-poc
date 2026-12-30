import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Credentials, Registration, Session } from '../domain/session.model';

interface AuthResponse {
  token: string;
  user: { id: number; name: string; role: 'customer' | 'admin' };
}

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);

  login(credentials: Credentials): Observable<Session> {
    return this.http.post<AuthResponse>('/api/login', credentials).pipe(map(toSession));
  }

  register(registration: Registration): Observable<Session> {
    return this.http.post<AuthResponse>('/api/register', registration).pipe(map(toSession));
  }
}

function toSession({ token, user }: AuthResponse): Session {
  return { token, user: { id: user.id, name: user.name, isAdmin: user.role === 'admin' } };
}
