import { Routes } from '@angular/router';
import { authGuard } from '@shared';
import { CartComponent } from './presentation/cart.component';
import { CheckoutComponent } from './presentation/checkout.component';
import { OrderDetailsComponent } from './presentation/order-details.component';
import { OrderHistoryComponent } from './presentation/order-history.component';

export const routes: Routes = [
  { path: 'cart', component: CartComponent },
  { path: 'checkout', canActivate: [authGuard], component: CheckoutComponent },
  { path: '', canActivate: [authGuard], component: OrderHistoryComponent },
  { path: ':id', canActivate: [authGuard], component: OrderDetailsComponent },
];
