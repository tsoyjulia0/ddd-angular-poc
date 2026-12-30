import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Order, OrderDraft } from '../domain/order.model';

@Injectable({ providedIn: 'root' })
export class OrdersApi {
  private readonly http = inject(HttpClient);

  listFor(userId: number): Observable<Order[]> {
    return this.http.get<Order[]>('/api/orders', { params: { userId } });
  }

  get(id: number): Observable<Order> {
    return this.http.get<Order>(`/api/orders/${id}`);
  }

  create(draft: OrderDraft): Observable<Order> {
    return this.http.post<Order>('/api/orders', draft);
  }
}
