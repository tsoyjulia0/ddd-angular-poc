import { CartLine } from './cart';

export interface Order {
  id: number;
  userId: number;
  items: CartLine[];
  total: number;
  status: 'new' | 'delivered';
  createdAt: string;
}

export type OrderDraft = Pick<Order, 'userId' | 'items' | 'total'> & { address: string };

export const totalSpent = (orders: Order[]): number => orders.reduce((sum, o) => sum + o.total, 0);
export const containsProduct = (orders: Order[], productId: number): boolean =>
  orders.some((o) => o.items.some((i) => i.productId === productId));
