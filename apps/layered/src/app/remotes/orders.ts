import { Routes } from '@angular/router';
import { authGuard } from '../core/guards/auth.guard';
import { CartComponent } from '../features/components/cart/cart.component';
import { CheckoutComponent } from '../features/components/checkout/checkout.component';
import { OrderDetailsComponent } from '../features/components/order-details/order-details.component';
import { OrderHistoryComponent } from '../features/components/order-history/order-history.component';

export const routes: Routes = [
  { path: 'cart', component: CartComponent },
  { path: 'checkout', canActivate: [authGuard], component: CheckoutComponent },
  { path: '', canActivate: [authGuard], component: OrderHistoryComponent },
  { path: ':id', canActivate: [authGuard], component: OrderDetailsComponent },
];
