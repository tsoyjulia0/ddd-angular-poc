import { User } from './user.model';

export interface OrderItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: number;
  userId: User['id'];
  items: OrderItem[];
  total: number;
  status: 'new' | 'delivered';
  createdAt: string;
}
