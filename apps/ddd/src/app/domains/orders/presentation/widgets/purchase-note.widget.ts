import { Component, OnInit, inject, input, signal } from '@angular/core';
import { OrdersFacade } from '../../application/orders.facade';

@Component({
  selector: 'orders-purchase-note',
  template: `@if (purchased()) { <p data-testid="purchased">You have bought this product before.</p> }`,
})
export class PurchaseNoteWidget implements OnInit {
  readonly productId = input.required<number>();
  private readonly orders = inject(OrdersFacade);
  protected readonly purchased = signal(false);

  ngOnInit(): void {
    this.orders.hasPurchased(this.productId()).subscribe((purchased) => this.purchased.set(purchased));
  }
}
