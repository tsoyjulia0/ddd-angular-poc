import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  template: `
    <header>
      <a routerLink="/catalog" data-testid="nav-catalog">Catalog</a>
      <a routerLink="/orders/cart" data-testid="nav-cart">Cart (<span data-testid="cart-count">{{ cart.count() }}</span>)</a>
      <span class="spacer"></span>
      @if (auth.isAuthenticated()) {
        <a routerLink="/orders" data-testid="nav-orders">Orders</a>
        @if (auth.isAdmin()) { <a routerLink="/users" data-testid="nav-users">Users</a> }
        <a routerLink="/users/profile" data-testid="nav-profile">{{ users.currentUser()?.name }}</a>
        <button (click)="auth.logout()" data-testid="logout">Log out</button>
      } @else {
        <a routerLink="/login" data-testid="nav-login">Log in</a>
      }
    </header>
  `,
})
export class HeaderComponent {
  protected readonly auth = inject(AuthService);
  protected readonly users = inject(UserService);
  protected readonly cart = inject(CartService);
}
