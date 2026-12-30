import { Injectable, inject } from '@angular/core';
import { CUSTOMER_DIRECTORY, CustomerContact, DomainEvents, PRODUCT_AVAILABILITY, SESSION } from '@contracts';
import { NotificationService } from '@shared';
import { Observable, map, of, switchMap, tap, throwError } from 'rxjs';
import { findUnavailable } from '../domain/cart';
import { Order, containsProduct, totalSpent } from '../domain/order.model';
import { OrdersApi } from '../infrastructure/orders.api';
import { CartFacade } from './cart.facade';

@Injectable({ providedIn: 'root' })
export class OrdersFacade {
  private readonly api = inject(OrdersApi);
  private readonly cart = inject(CartFacade);
  private readonly session = inject(SESSION);
  private readonly customers = inject(CUSTOMER_DIRECTORY);
  private readonly availability = inject(PRODUCT_AVAILABILITY);
  private readonly events = inject(DomainEvents);
  private readonly notifications = inject(NotificationService);

  getOrder(id: number): Observable<Order> {
    return this.api.get(id);
  }

  getOrdersOf(customerId: number): Observable<Order[]> {
    return this.api.listFor(customerId);
  }

  getMyOrders(): Observable<Order[]> {
    return this.api.listFor(this.session.user()!.id);
  }

  getTotalSpent(customerId: number): Observable<number> {
    return this.api.listFor(customerId).pipe(map(totalSpent));
  }

  hasPurchased(productId: number): Observable<boolean> {
    const user = this.session.user();
    return user ? this.api.listFor(user.id).pipe(map((orders) => containsProduct(orders, productId))) : of(false);
  }

  getContact(customerId: number): Observable<CustomerContact> {
    return this.customers.getContact(customerId);
  }

  getMyContact(): Observable<CustomerContact> {
    return this.customers.getContact(this.session.user()!.id);
  }

  placeOrder(address: string): Observable<Order> {
    const items = this.cart.lines();
    return this.availability.getStock(items.map((l) => l.productId)).pipe(
      switchMap((stock) => {
        const missing = findUnavailable(items, stock);
        return missing
          ? throwError(() => new Error(`${missing.name} is out of stock`))
          : this.api.create({ userId: this.session.user()!.id, address, items, total: this.cart.total() });
      }),
      tap((order) => {
        this.cart.clear();
        this.events.publish({ type: 'OrderPlaced', orderId: order.id });
        this.notifications.show(`Order #${order.id} placed`);
      }),
    );
  }
}
