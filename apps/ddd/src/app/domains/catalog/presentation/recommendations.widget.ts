import { Component, OnInit, inject, input, signal } from '@angular/core';
import { CatalogFacade } from '../application/catalog.facade';
import { Product } from '../domain/product.model';
import { ProductCardComponent } from './product-card.component';

@Component({
  selector: 'catalog-recommendations',
  imports: [ProductCardComponent],
  template: `
    <section data-testid="recommendations">
      <h2>Recommended for you</h2>
      <div class="grid">@for (product of products(); track product.id) { <catalog-product-card [product]="product" /> }</div>
    </section>
  `,
})
export class RecommendationsWidget implements OnInit {
  readonly customerId = input.required<number>();
  private readonly catalog = inject(CatalogFacade);
  protected readonly products = signal<Product[]>([]);

  ngOnInit(): void {
    this.catalog.getRecommendations(this.customerId()).subscribe((products) => this.products.set(products));
  }
}
