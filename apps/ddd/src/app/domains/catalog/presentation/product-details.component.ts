import { Component, OnInit, inject, input, signal } from '@angular/core';
import { MoneyPipe, WidgetSlotComponent } from '@shared';
import { CatalogFacade } from '../application/catalog.facade';
import { Product } from '../domain/product.model';

@Component({
  selector: 'catalog-product-details',
  imports: [MoneyPipe, WidgetSlotComponent],
  template: `
    @if (product(); as p) {
      <article class="card">
        <h1 data-testid="product-name">{{ p.name }}</h1>
        <p>{{ p.description }}</p>
        <p>{{ p.price | money }}, in stock: <span data-testid="stock">{{ p.stock }}</span></p>
        <app-widget-slot name="orders.purchase-note" [inputs]="{ productId: p.id }" />
        <app-widget-slot name="orders.add-to-cart" [inputs]="{ product: { productId: p.id, name: p.name, price: p.price } }" />
      </article>
    }
  `,
})
export class ProductDetailsComponent implements OnInit {
  readonly id = input.required<string>();
  private readonly catalog = inject(CatalogFacade);
  protected readonly product = signal<Product | null>(null);

  ngOnInit(): void {
    this.catalog.getProduct(Number(this.id())).subscribe((product) => this.product.set(product));
  }
}
