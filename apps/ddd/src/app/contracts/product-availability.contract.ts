import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

/** What other contexts may know about a product when it leaves the catalog. */
export interface ProductSnapshot {
  productId: number;
  name: string;
  price: number;
}

/** Published by the catalog context: units in stock per product id. */
export interface ProductAvailabilityPort {
  getStock(productIds: number[]): Observable<Map<number, number>>;
}

export const PRODUCT_AVAILABILITY = new InjectionToken<ProductAvailabilityPort>('PRODUCT_AVAILABILITY');
