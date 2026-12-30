import { Component, OnInit, inject, input, signal } from '@angular/core';
import { MoneyPipe } from '@shared';
import { OrdersFacade } from '../application/orders.facade';
import { Order } from '../domain/order.model';

@Component({
  selector: 'orders-details',
  imports: [MoneyPipe],
  template: `
    @if (order(); as o) {
      <h1 data-testid="order-title">Order #{{ o.id }}</h1>
      <div class="card">
        <p>Customer: <span data-testid="order-customer">{{ customerName() }}</span></p>
        @for (item of o.items; track item.productId) { <p data-testid="order-item">{{ item.name }} × {{ item.quantity }}</p> }
        <p>Total: <span data-testid="order-total">{{ o.total | money }}</span></p>
      </div>
    }
  `,
})
export class OrderDetailsComponent implements OnInit {
  readonly id = input.required<string>();
  private readonly orders = inject(OrdersFacade);
  protected readonly order = signal<Order | null>(null);
  protected readonly customerName = signal('');

  ngOnInit(): void {
    this.orders.getOrder(Number(this.id())).subscribe((order) => {
      this.order.set(order);
      this.orders.getContact(order.userId).subscribe((contact) => this.customerName.set(contact.name));
    });
  }
}
