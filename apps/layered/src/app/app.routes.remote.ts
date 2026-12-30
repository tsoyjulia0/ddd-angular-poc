import { Routes } from '@angular/router';
import { loadRemote } from '../../../../federation/load-remote';

const remote = (name: string) => () => loadRemote<{ routes: Routes }>(name).then((m) => m.routes);

/** Direct split of the layered application: one remote per URL prefix. */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'catalog' },
  { path: 'catalog', loadChildren: remote('catalog') },
  { path: 'users', loadChildren: remote('users') },
  { path: 'orders', loadChildren: remote('orders') },
  { path: '', loadChildren: remote('auth') },
];
