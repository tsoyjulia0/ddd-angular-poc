import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Order } from '../../../core/models/order.model';
import { OrderService } from '../../../core/services/order.service';
import { UserService } from '../../../core/services/user.service';
import { MoneyPipe } from '../../../shared/pipes/money.pipe';

@Component({
  selector: 'app-order-history',
  imports: [RouterLink, MoneyPipe],
  template: `
    <h1>Orders</h1>
    @for (order of orders(); track order.id) {
      <div class="card" data-testid="order-row"><a [routerLink]="['/orders', order.id]">#{{ order.id }}</a>: {{ order.total | money }}, {{ order.status }}</div>
    }
  `,
})
export class OrderHistoryComponent {
  protected readonly orders = signal<Order[]>([]);

  constructor() {
    const user = inject(UserService).currentUser()!;
    inject(OrderService).getOrders(user.id).subscribe((orders) => this.orders.set(orders));
  }
}
