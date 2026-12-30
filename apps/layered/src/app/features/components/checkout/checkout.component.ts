import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { UserService } from '../../../core/services/user.service';
import { MoneyPipe } from '../../../shared/pipes/money.pipe';

@Component({
  selector: 'app-checkout',
  imports: [FormsModule, MoneyPipe],
  template: `
    <h1>Checkout</h1>
    <form class="card" (ngSubmit)="submit()">
      <label>Delivery address <input name="address" [(ngModel)]="address" data-testid="checkout-address" /></label>
      <p>Total: <strong data-testid="checkout-total">{{ cart.total() | money }}</strong></p>
      @if (error()) { <p class="error" data-testid="checkout-error">{{ error() }}</p> }
      <button data-testid="place-order" [disabled]="!cart.count()">Place order</button>
    </form>
  `,
})
export class CheckoutComponent {
  private readonly orderService = inject(OrderService);
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);
  protected readonly cart = inject(CartService);
  protected address = this.userService.currentUser()?.address ?? '';
  protected readonly error = signal('');

  submit(): void {
    this.orderService.placeOrder(this.address).subscribe({
      next: (order) => this.router.navigate(['/orders', order.id]),
      error: (err: Error) => this.error.set(err.message),
    });
  }
}
