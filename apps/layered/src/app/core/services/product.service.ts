import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { Product } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  readonly products = signal<Product[]>([]);

  loadProducts(): Observable<Product[]> {
    return this.http.get<Product[]>('/api/products').pipe(tap((products) => this.products.set(products)));
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`/api/products/${id}`);
  }

  getRecommendations(userId: number): Observable<Product[]> {
    return this.http.get<Product[]>('/api/recommendations', { params: { userId } });
  }
}
