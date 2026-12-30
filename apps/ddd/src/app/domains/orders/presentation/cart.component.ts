import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MoneyPipe } from '@shared';
import { CartFacade } from '../application/cart.facade';

@Component({
  selector: 'orders-cart',
  imports: [RouterLink, MoneyPipe],
  template: `
    <h1>Cart</h1>
    @for (line of cart.lines(); track line.productId) {
      <div class="card" data-testid="cart-item">
        {{ line.name }} × {{ line.quantity }}: {{ line.price * line.quantity | money }}
        <button (click)="cart.remove(line.productId)" data-testid="remove-item">Remove</button>
      </div>
    } @empty { <p data-testid="cart-empty">Your cart is empty.</p> }
    @if (cart.count()) {
      <p>Total: <strong data-testid="cart-total">{{ cart.total() | money }}</strong></p>
      <a routerLink="/orders/checkout" data-testid="go-checkout">Checkout</a>
    }
  `,
})
export class CartComponent {
  protected readonly cart = inject(CartFacade);
}
