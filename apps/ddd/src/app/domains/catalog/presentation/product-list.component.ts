import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogFacade } from '../application/catalog.facade';
import { categoriesOf, filterProducts } from '../domain/product.model';
import { ProductCardComponent } from './product-card.component';

@Component({
  selector: 'catalog-product-list',
  imports: [FormsModule, ProductCardComponent],
  template: `
    <h1>Catalog</h1>
    <label>Search <input [ngModel]="query()" (ngModelChange)="query.set($event)" data-testid="search" /></label>
    <label>Category
      <select [ngModel]="category()" (ngModelChange)="category.set($event)" data-testid="category">
        <option value="">All</option>
        @for (c of categories(); track c) { <option [value]="c">{{ c }}</option> }
      </select>
    </label>
    <div class="grid">
      @for (product of visible(); track product.id) { <catalog-product-card [product]="product" /> }
    </div>
  `,
})
export class ProductListComponent {
  private readonly catalog = inject(CatalogFacade);
  protected readonly query = signal('');
  protected readonly category = signal('');
  protected readonly categories = computed(() => categoriesOf(this.catalog.products()));
  protected readonly visible = computed(() => filterProducts(this.catalog.products(), this.query(), this.category()));

  constructor() {
    this.catalog.refresh();
  }
}
