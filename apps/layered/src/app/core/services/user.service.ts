import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  readonly currentUser = signal<User | null>(null);

  getUser(id: number): Observable<User> {
    return this.http.get<User>(`/api/users/${id}`);
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>('/api/users');
  }

  updateUser(id: number, changes: Partial<User>): Observable<User> {
    return this.http.put<User>(`/api/users/${id}`, changes).pipe(tap((user) => this.currentUser.set(user)));
  }
}
