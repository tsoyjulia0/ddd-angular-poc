import { Component, OnInit, inject, input, signal } from '@angular/core';
import { Order } from '../../../core/models/order.model';
import { User } from '../../../core/models/user.model';
import { OrderService } from '../../../core/services/order.service';
import { UserService } from '../../../core/services/user.service';
import { MoneyPipe } from '../../../shared/pipes/money.pipe';

@Component({
  selector: 'app-order-details',
  imports: [MoneyPipe],
  template: `
    @if (order(); as o) {
      <h1 data-testid="order-title">Order #{{ o.id }}</h1>
      <div class="card">
        <p>Customer: <span data-testid="order-customer">{{ customer()?.name }}</span></p>
        @for (item of o.items; track item.productId) { <p data-testid="order-item">{{ item.name }} × {{ item.quantity }}</p> }
        <p>Total: <span data-testid="order-total">{{ o.total | money }}</span></p>
      </div>
    }
  `,
})
export class OrderDetailsComponent implements OnInit {
  readonly id = input.required<string>();
  private readonly orderService = inject(OrderService);
  private readonly userService = inject(UserService);
  protected readonly order = signal<Order | null>(null);
  protected readonly customer = signal<User | null>(null);

  ngOnInit(): void {
    this.orderService.getOrder(Number(this.id())).subscribe((order) => {
      this.order.set(order);
      this.userService.getUser(order.userId).subscribe((user) => this.customer.set(user));
    });
  }
}
