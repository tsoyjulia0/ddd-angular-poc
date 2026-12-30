import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../core/models/product.model';
import { CartService } from '../../core/services/cart.service';
import { MoneyPipe } from '../pipes/money.pipe';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, MoneyPipe],
  template: `
    <article class="card" data-testid="product-card">
      <h3><a [routerLink]="['/catalog', product().id]">{{ product().name }}</a></h3>
      <p>{{ product().price | money }}</p>
      <button (click)="cart.add(product())" data-testid="add-to-cart">Add to cart</button>
    </article>
  `,
})
export class ProductCardComponent {
  readonly product = input.required<Product>();
  protected readonly cart = inject(CartService);
}
