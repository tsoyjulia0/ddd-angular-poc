import { Routes } from '@angular/router';
import { domains } from './domain-loaders';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'catalog' },
  { path: 'catalog', loadChildren: () => domains.catalog().then((m) => m.routes) },
  { path: 'users', loadChildren: () => domains.users().then((m) => m.routes) },
  { path: 'orders', loadChildren: () => domains.orders().then((m) => m.routes) },
  { path: '', loadChildren: () => domains.auth().then((m) => m.routes) },
];
