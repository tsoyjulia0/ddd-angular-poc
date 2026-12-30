import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductSnapshot } from '@contracts';
import { MoneyPipe, WidgetSlotComponent } from '@shared';
import { Product } from '../domain/product.model';

@Component({
  selector: 'catalog-product-card',
  imports: [RouterLink, MoneyPipe, WidgetSlotComponent],
  template: `
    <article class="card" data-testid="product-card">
      <h3><a [routerLink]="['/catalog', product().id]">{{ product().name }}</a></h3>
      <p>{{ product().price | money }}</p>
      <app-widget-slot name="orders.add-to-cart" [inputs]="{ product: snapshot() }" />
    </article>
  `,
})
export class ProductCardComponent {
  readonly product = input.required<Product>();
  protected readonly snapshot = computed<ProductSnapshot>(() => {
    const { id, name, price } = this.product();
    return { productId: id, name, price };
  });
}
