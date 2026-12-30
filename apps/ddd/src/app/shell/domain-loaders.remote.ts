import { loadRemote } from '../../../../../federation/load-remote';

/** Microfrontends: the same contexts, loaded from separately deployed remotes. */
export const domains = {
  auth: () => loadRemote<typeof import('../domains/auth/public-api')>('auth'),
  users: () => loadRemote<typeof import('../domains/users/public-api')>('users'),
  catalog: () => loadRemote<typeof import('../domains/catalog/public-api')>('catalog'),
  orders: () => loadRemote<typeof import('../domains/orders/public-api')>('orders'),
};
