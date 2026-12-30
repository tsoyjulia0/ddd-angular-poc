import { Component, inject } from '@angular/core';
import { CartFacade } from '../../application/cart.facade';

@Component({
  selector: 'orders-cart-badge',
  template: `(<span data-testid="cart-count">{{ cart.count() }}</span>)`,
})
export class CartBadgeWidget {
  protected readonly cart = inject(CartFacade);
}
