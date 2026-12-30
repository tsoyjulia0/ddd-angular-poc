import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Customer, ProfileChanges } from '../domain/customer.model';

@Injectable({ providedIn: 'root' })
export class UsersApi {
  private readonly http = inject(HttpClient);

  get(id: number): Observable<Customer> {
    return this.http.get<Customer>(`/api/users/${id}`);
  }

  list(): Observable<Customer[]> {
    return this.http.get<Customer[]>('/api/users');
  }

  update(id: number, changes: ProfileChanges): Observable<Customer> {
    return this.http.put<Customer>(`/api/users/${id}`, changes);
  }
}
