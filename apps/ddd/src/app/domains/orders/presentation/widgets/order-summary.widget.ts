import { Component, OnInit, inject, input, signal } from '@angular/core';
import { MoneyPipe } from '@shared';
import { OrdersFacade } from '../../application/orders.facade';
import { Order } from '../../domain/order.model';

@Component({
  selector: 'orders-summary',
  imports: [MoneyPipe],
  template: `
    <section class="card" data-testid="order-summary">
      <h2>Recent orders</h2>
      @for (order of orders(); track order.id) { <p>#{{ order.id }}: {{ order.total | money }}, {{ order.status }}</p> } @empty { <p>No orders yet.</p> }
    </section>
  `,
})
export class OrderSummaryWidget implements OnInit {
  readonly customerId = input.required<number>();
  private readonly facade = inject(OrdersFacade);
  protected readonly orders = signal<Order[]>([]);

  ngOnInit(): void {
    this.facade.getOrdersOf(this.customerId()).subscribe((orders) => this.orders.set(orders));
  }
}
