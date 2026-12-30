import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SESSION } from '@contracts';
import { WidgetSlotComponent } from '@shared';

@Component({
  selector: 'app-header',
  imports: [RouterLink, WidgetSlotComponent],
  template: `
    <header>
      <a routerLink="/catalog" data-testid="nav-catalog">Catalog</a>
      <a routerLink="/orders/cart" data-testid="nav-cart">Cart <app-widget-slot name="orders.cart-badge" /></a>
      <span class="spacer"></span>
      @if (session.user(); as user) {
        <a routerLink="/orders" data-testid="nav-orders">Orders</a>
        @if (user.isAdmin) { <a routerLink="/users" data-testid="nav-users">Users</a> }
        <a routerLink="/users/profile" data-testid="nav-profile">{{ user.name }}</a>
        <button (click)="session.logout()" data-testid="logout">Log out</button>
      } @else {
        <a routerLink="/login" data-testid="nav-login">Log in</a>
      }
    </header>
  `,
})
export class HeaderComponent {
  protected readonly session = inject(SESSION);
}
