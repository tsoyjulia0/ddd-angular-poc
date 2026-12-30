import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';

/**
 * In-memory backend used by every variant of the application, so that the
 * variants differ only in architecture. It is test infrastructure and is
 * excluded from all architectural metrics.
 */
const products = [
  { id: 1, name: 'Mechanical keyboard', price: 45000, category: 'Accessories', stock: 7, description: 'Hot-swappable 75% keyboard.' },
  { id: 2, name: 'Wireless mouse', price: 18000, category: 'Accessories', stock: 12, description: 'Lightweight mouse, 80 h battery.' },
  { id: 3, name: '27-inch monitor', price: 145000, category: 'Displays', stock: 3, description: 'QHD IPS panel, 165 Hz.' },
  { id: 4, name: 'USB-C dock', price: 62000, category: 'Accessories', stock: 5, description: 'Dual display, 100 W charging.' },
  { id: 5, name: 'Portable display', price: 98000, category: 'Displays', stock: 2, description: '15.6-inch USB-C display.' },
  { id: 6, name: 'Noise-cancelling headset', price: 76000, category: 'Audio', stock: 9, description: 'Over-ear headset with microphone.' },
];
const users = [
  { id: 1, name: 'Aigerim', email: 'customer@shop.kz', role: 'customer', address: 'Almaty, Tole bi 59' },
  { id: 2, name: 'Daniyar', email: 'admin@shop.kz', role: 'admin', address: 'Astana, Mangilik El 1' },
];
const orders: any[] = [
  { id: 100, userId: 1, items: [{ productId: 2, name: 'Wireless mouse', price: 18000, quantity: 1 }], total: 18000, status: 'delivered', createdAt: '2026-11-02' },
];

const ok = (body: unknown) => of(new HttpResponse({ status: 200, body: structuredClone(body) })).pipe(delay(5));
const fail = (status: number, message: string) => throwError(() => new HttpErrorResponse({ status, error: { message } }));

export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/')) return next(req);
  const log: string[] = ((globalThis as any).__apiLog ??= []);
  log.push(`${req.method} ${req.urlWithParams}`);
  const body = req.body as any;
  const [, resource, rawId] = req.url.split('/').slice(1);
  const id = Number(rawId);

  switch (`${req.method} ${resource}${rawId ? '/:id' : ''}`) {
    case 'POST login': {
      const user = users.find((u) => u.email === body.email);
      return user && body.password === 'secret' ? ok({ token: `token-${user.id}`, user }) : fail(401, 'Invalid credentials');
    }
    case 'POST register': {
      const user = { id: users.length + 1, name: body.name, email: body.email, role: 'customer', address: '' };
      users.push(user);
      return ok({ token: `token-${user.id}`, user });
    }
    case 'GET users': return ok(users);
    case 'GET users/:id': return ok(users.find((u) => u.id === id));
    case 'PUT users/:id': return ok(Object.assign(users.find((u) => u.id === id)!, body));
    case 'GET products': return ok(products);
    case 'GET products/:id': return ok(products.find((p) => p.id === id));
    case 'GET recommendations': return ok(products.slice(2, 5));
    case 'GET orders': return ok(orders.filter((o) => o.userId === Number(req.params.get('userId'))));
    case 'GET orders/:id': return ok(orders.find((o) => o.id === id));
    case 'POST orders': {
      const order = { id: 100 + orders.length, status: 'new', createdAt: '2026-12-31', ...body };
      orders.push(order);
      for (const item of order.items) products.find((p) => p.id === item.productId)!.stock -= item.quantity;
      return ok(order);
    }
  }
  return fail(404, 'Not found');
};
