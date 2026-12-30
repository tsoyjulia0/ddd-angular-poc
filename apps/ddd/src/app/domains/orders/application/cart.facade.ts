import { Injectable, computed, inject, signal } from '@angular/core';
import { DomainEvents, ProductSnapshot } from '@contracts';
import { NotificationService } from '@shared';
import { CartLine, addToCart, cartCount, cartTotal } from '../domain/cart';

@Injectable({ providedIn: 'root' })
export class CartFacade {
  private readonly notifications = inject(NotificationService);
  readonly lines = signal<CartLine[]>([]);
  readonly count = computed(() => cartCount(this.lines()));
  readonly total = computed(() => cartTotal(this.lines()));

  constructor() {
    inject(DomainEvents)
      .on('SessionEnded')
      .subscribe(() => this.clear());
  }

  add(product: ProductSnapshot): void {
    this.lines.update((lines) => addToCart(lines, product));
    this.notifications.show(`${product.name} added to cart`);
  }

  remove(productId: number): void {
    this.lines.update((lines) => lines.filter((l) => l.productId !== productId));
  }

  clear(): void {
    this.lines.set([]);
  }
}
