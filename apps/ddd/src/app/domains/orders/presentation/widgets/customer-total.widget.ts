import { Component, OnInit, inject, input, signal } from '@angular/core';
import { MoneyPipe } from '@shared';
import { OrdersFacade } from '../../application/orders.facade';

@Component({
  selector: 'orders-customer-total',
  imports: [MoneyPipe],
  template: `{{ total() | money }}`,
})
export class CustomerTotalWidget implements OnInit {
  readonly customerId = input.required<number>();
  private readonly orders = inject(OrdersFacade);
  protected readonly total = signal(0);

  ngOnInit(): void {
    this.orders.getTotalSpent(this.customerId()).subscribe((total) => this.total.set(total));
  }
}
