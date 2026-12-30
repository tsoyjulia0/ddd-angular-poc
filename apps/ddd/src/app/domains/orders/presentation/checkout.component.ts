import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MoneyPipe } from '@shared';
import { CartFacade } from '../application/cart.facade';
import { OrdersFacade } from '../application/orders.facade';

@Component({
  selector: 'orders-checkout',
  imports: [FormsModule, MoneyPipe],
  template: `
    <h1>Checkout</h1>
    <form class="card" (ngSubmit)="submit()">
      <label>Delivery address <input name="address" [ngModel]="address()" (ngModelChange)="address.set($event)" data-testid="checkout-address" /></label>
      <p>Total: <strong data-testid="checkout-total">{{ cart.total() | money }}</strong></p>
      @if (error()) { <p class="error" data-testid="checkout-error">{{ error() }}</p> }
      <button data-testid="place-order" [disabled]="!cart.count()">Place order</button>
    </form>
  `,
})
export class CheckoutComponent {
  private readonly orders = inject(OrdersFacade);
  private readonly router = inject(Router);
  protected readonly cart = inject(CartFacade);
  protected readonly address = signal('');
  protected readonly error = signal('');

  constructor() {
    this.orders.getMyContact().subscribe((contact) => this.address.set(contact.address));
  }

  submit(): void {
    this.orders.placeOrder(this.address()).subscribe({
      next: (order) => this.router.navigate(['/orders', order.id]),
      error: (err: Error) => this.error.set(err.message),
    });
  }
}
