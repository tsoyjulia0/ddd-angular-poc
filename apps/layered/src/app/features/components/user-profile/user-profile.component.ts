import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Order } from '../../../core/models/order.model';
import { Product } from '../../../core/models/product.model';
import { NotificationService } from '../../../core/services/notification.service';
import { OrderService } from '../../../core/services/order.service';
import { ProductService } from '../../../core/services/product.service';
import { UserService } from '../../../core/services/user.service';
import { MoneyPipe } from '../../../shared/pipes/money.pipe';
import { ProductCardComponent } from '../../../shared/ui/product-card.component';

@Component({
  selector: 'app-user-profile',
  imports: [FormsModule, MoneyPipe, ProductCardComponent],
  template: `
    <h1>Profile</h1>
    <form class="card" (ngSubmit)="save()">
      <label>Name <input name="name" [(ngModel)]="name" data-testid="profile-name" /></label>
      <label>Address <input name="address" [(ngModel)]="address" data-testid="profile-address" /></label>
      <button data-testid="save-profile">Save</button>
    </form>
    <section class="card" data-testid="order-summary">
      <h2>Recent orders</h2>
      @for (order of orders(); track order.id) { <p>#{{ order.id }}: {{ order.total | money }}, {{ order.status }}</p> } @empty { <p>No orders yet.</p> }
    </section>
    <section data-testid="recommendations">
      <h2>Recommended for you</h2>
      <div class="grid">@for (product of recommendations(); track product.id) { <app-product-card [product]="product" /> }</div>
    </section>
  `,
})
export class UserProfileComponent {
  private readonly userService = inject(UserService);
  private readonly orderService = inject(OrderService);
  private readonly productService = inject(ProductService);
  private readonly notifications = inject(NotificationService);
  private readonly user = this.userService.currentUser()!;
  protected name = this.user.name;
  protected address = this.user.address;
  protected readonly orders = signal<Order[]>([]);
  protected readonly recommendations = signal<Product[]>([]);

  constructor() {
    this.orderService.getOrders(this.user.id).subscribe((orders) => this.orders.set(orders));
    this.productService.getRecommendations(this.user.id).subscribe((products) => this.recommendations.set(products));
  }

  save(): void {
    this.userService
      .updateUser(this.user.id, { name: this.name, address: this.address })
      .subscribe(() => this.notifications.show('Profile saved'));
  }
}
