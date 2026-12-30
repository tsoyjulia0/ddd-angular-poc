import { Component, OnInit, inject, input, signal } from '@angular/core';
import { Product } from '../../../core/models/product.model';
import { CartService } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { ProductService } from '../../../core/services/product.service';
import { UserService } from '../../../core/services/user.service';
import { MoneyPipe } from '../../../shared/pipes/money.pipe';

@Component({
  selector: 'app-product-details',
  imports: [MoneyPipe],
  template: `
    @if (product(); as p) {
      <article class="card">
        <h1 data-testid="product-name">{{ p.name }}</h1>
        <p>{{ p.description }}</p>
        <p>{{ p.price | money }}, in stock: <span data-testid="stock">{{ p.stock }}</span></p>
        @if (purchased()) { <p data-testid="purchased">You have bought this product before.</p> }
        <button (click)="cart.add(p)" data-testid="add-to-cart">Add to cart</button>
      </article>
    }
  `,
})
export class ProductDetailsComponent implements OnInit {
  readonly id = input.required<string>();
  private readonly productService = inject(ProductService);
  private readonly orderService = inject(OrderService);
  private readonly userService = inject(UserService);
  protected readonly cart = inject(CartService);
  protected readonly product = signal<Product | null>(null);
  protected readonly purchased = signal(false);

  ngOnInit(): void {
    const productId = Number(this.id());
    this.productService.getProduct(productId).subscribe((product) => this.product.set(product));
    const user = this.userService.currentUser();
    if (user) this.orderService.hasPurchased(user.id, productId).subscribe((purchased) => this.purchased.set(purchased));
  }
}
