import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map, switchMap, tap, throwError } from 'rxjs';
import { Order } from '../models/order.model';
import { CartService } from './cart.service';
import { NotificationService } from './notification.service';
import { ProductService } from './product.service';
import { UserService } from './user.service';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly cartService = inject(CartService);
  private readonly productService = inject(ProductService);
  private readonly userService = inject(UserService);
  private readonly notifications = inject(NotificationService);

  getOrders(userId: number): Observable<Order[]> {
    return this.http.get<Order[]>('/api/orders', { params: { userId } });
  }

  getOrder(id: number): Observable<Order> {
    return this.http.get<Order>(`/api/orders/${id}`);
  }

  hasPurchased(userId: number, productId: number): Observable<boolean> {
    return this.getOrders(userId).pipe(map((orders) => orders.some((o) => o.items.some((i) => i.productId === productId))));
  }

  getTotalSpent(userId: number): Observable<number> {
    return this.getOrders(userId).pipe(map((orders) => orders.reduce((sum, order) => sum + order.total, 0)));
  }

  placeOrder(address: string): Observable<Order> {
    const items = this.cartService.items();
    return forkJoin(items.map((item) => this.productService.getProduct(item.product.id))).pipe(
      switchMap((products) => {
        const missing = products.find((product, i) => product.stock < items[i].quantity);
        if (missing) return throwError(() => new Error(`${missing.name} is out of stock`));
        return this.http.post<Order>('/api/orders', {
          userId: this.userService.currentUser()!.id,
          address,
          items: items.map((i) => ({ productId: i.product.id, name: i.product.name, price: i.product.price, quantity: i.quantity })),
          total: this.cartService.total(),
        });
      }),
      tap((order) => {
        this.cartService.clear();
        this.productService.loadProducts().subscribe();
        this.notifications.show(`Order #${order.id} placed`);
      }),
    );
  }
}
