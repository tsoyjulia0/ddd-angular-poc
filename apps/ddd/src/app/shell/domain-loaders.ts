/** Modular monolith: contexts are lazy chunks of one build. */
export const domains = {
  auth: () => import('../domains/auth/public-api'),
  users: () => import('../domains/users/public-api'),
  catalog: () => import('../domains/catalog/public-api'),
  orders: () => import('../domains/orders/public-api'),
};
