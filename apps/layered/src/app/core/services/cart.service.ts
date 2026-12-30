import { Injectable, computed, inject, signal } from '@angular/core';
import { CartItem } from '../models/cart.model';
import { Product } from '../models/product.model';
import { NotificationService } from './notification.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly notifications = inject(NotificationService);
  readonly items = signal<CartItem[]>([]);
  readonly count = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  readonly total = computed(() => this.items().reduce((sum, item) => sum + item.quantity * item.product.price, 0));

  add(product: Product): void {
    const existing = this.items().find((item) => item.product.id === product.id);
    this.items.update((items) =>
      existing
        ? items.map((item) => (item === existing ? { ...item, quantity: item.quantity + 1 } : item))
        : [...items, { product, quantity: 1 }],
    );
    this.notifications.show(`${product.name} added to cart`);
  }

  remove(productId: number): void {
    this.items.update((items) => items.filter((item) => item.product.id !== productId));
  }

  clear(): void {
    this.items.set([]);
  }
}
