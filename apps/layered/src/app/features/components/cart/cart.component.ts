import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { MoneyPipe } from '../../../shared/pipes/money.pipe';

@Component({
  selector: 'app-cart',
  imports: [RouterLink, MoneyPipe],
  template: `
    <h1>Cart</h1>
    @for (item of cart.items(); track item.product.id) {
      <div class="card" data-testid="cart-item">
        {{ item.product.name }} × {{ item.quantity }}: {{ item.product.price * item.quantity | money }}
        <button (click)="cart.remove(item.product.id)" data-testid="remove-item">Remove</button>
      </div>
    } @empty { <p data-testid="cart-empty">Your cart is empty.</p> }
    @if (cart.count()) {
      <p>Total: <strong data-testid="cart-total">{{ cart.total() | money }}</strong></p>
      <a routerLink="/orders/checkout" data-testid="go-checkout">Checkout</a>
    }
  `,
})
export class CartComponent {
  protected readonly cart = inject(CartService);
}
