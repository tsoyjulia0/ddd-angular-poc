import { Injectable, inject, signal } from '@angular/core';
import { DomainEvents, ProductAvailabilityPort } from '@contracts';
import { Observable, forkJoin, map } from 'rxjs';
import { Product } from '../domain/product.model';
import { CatalogApi } from '../infrastructure/catalog.api';

@Injectable({ providedIn: 'root' })
export class CatalogFacade implements ProductAvailabilityPort {
  private readonly api = inject(CatalogApi);
  readonly products = signal<Product[]>([]);

  constructor() {
    inject(DomainEvents)
      .on('OrderPlaced')
      .subscribe(() => this.refresh());
  }

  refresh(): void {
    this.api.list().subscribe((products) => this.products.set(products));
  }

  getProduct(id: number): Observable<Product> {
    return this.api.get(id);
  }

  getRecommendations(customerId: number): Observable<Product[]> {
    return this.api.recommendations(customerId);
  }

  getStock(productIds: number[]): Observable<Map<number, number>> {
    return forkJoin(productIds.map((id) => this.api.get(id))).pipe(map((products) => new Map(products.map((p) => [p.id, p.stock]))));
  }
}
