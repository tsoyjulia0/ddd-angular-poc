import { Component, inject, input } from '@angular/core';
import { ProductSnapshot } from '@contracts';
import { CartFacade } from '../../application/cart.facade';

@Component({
  selector: 'orders-add-to-cart',
  template: `<button (click)="cart.add(product())" data-testid="add-to-cart">Add to cart</button>`,
})
export class AddToCartWidget {
  readonly product = input.required<ProductSnapshot>();
  protected readonly cart = inject(CartFacade);
}
