import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'catalog' },
  { path: 'login', loadComponent: () => import('./features/components/login/login.component').then((m) => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./features/components/register/register.component').then((m) => m.RegisterComponent) },
  { path: 'catalog', loadComponent: () => import('./features/components/product-list/product-list.component').then((m) => m.ProductListComponent) },
  { path: 'catalog/:id', loadComponent: () => import('./features/components/product-details/product-details.component').then((m) => m.ProductDetailsComponent) },
  { path: 'users/profile', canActivate: [authGuard], loadComponent: () => import('./features/components/user-profile/user-profile.component').then((m) => m.UserProfileComponent) },
  { path: 'users', canActivate: [adminGuard], loadComponent: () => import('./features/components/user-list/user-list.component').then((m) => m.UserListComponent) },
  { path: 'orders/cart', loadComponent: () => import('./features/components/cart/cart.component').then((m) => m.CartComponent) },
  { path: 'orders/checkout', canActivate: [authGuard], loadComponent: () => import('./features/components/checkout/checkout.component').then((m) => m.CheckoutComponent) },
  { path: 'orders', canActivate: [authGuard], loadComponent: () => import('./features/components/order-history/order-history.component').then((m) => m.OrderHistoryComponent) },
  { path: 'orders/:id', canActivate: [authGuard], loadComponent: () => import('./features/components/order-details/order-details.component').then((m) => m.OrderDetailsComponent) },
];
