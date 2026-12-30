import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { ProductCardComponent } from '../../../shared/ui/product-card.component';

@Component({
  selector: 'app-product-list',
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
      @for (product of visible(); track product.id) { <app-product-card [product]="product" /> }
    </div>
  `,
})
export class ProductListComponent {
  private readonly productService = inject(ProductService);
  protected readonly query = signal('');
  protected readonly category = signal('');
  protected readonly categories = computed(() => [...new Set(this.productService.products().map((p) => p.category))]);
  protected readonly visible = computed(() =>
    this.productService
      .products()
      .filter((p) => p.name.toLowerCase().includes(this.query().toLowerCase()))
      .filter((p) => !this.category() || p.category === this.category()),
  );

  constructor() {
    this.productService.loadProducts().subscribe();
  }
}
