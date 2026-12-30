import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { MoneyPipe } from '@shared';
import { OrdersFacade } from '../application/orders.facade';

@Component({
  selector: 'orders-history',
  imports: [RouterLink, MoneyPipe],
  template: `
    <h1>Orders</h1>
    @for (order of orders(); track order.id) {
      <div class="card" data-testid="order-row"><a [routerLink]="['/orders', order.id]">#{{ order.id }}</a>: {{ order.total | money }}, {{ order.status }}</div>
    }
  `,
})
export class OrderHistoryComponent {
  protected readonly orders = toSignal(inject(OrdersFacade).getMyOrders(), { initialValue: [] });
}
