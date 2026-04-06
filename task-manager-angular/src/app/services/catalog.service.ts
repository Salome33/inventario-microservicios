import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Category,
  CategoryRequest,
  Product,
  ProductRequest
} from '../models/inventory.models';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);

  categories(): Observable<Category[]> {
    return this.http.get<Category[]>('/api/categories');
  }

  createCategory(payload: CategoryRequest): Observable<Category> {
    return this.http.post<Category>('/api/categories', payload);
  }

  updateCategory(id: string, payload: CategoryRequest): Observable<Category> {
    return this.http.put<Category>(`/api/categories/${id}`, payload);
  }

  deleteCategory(id: string): Observable<void> {
    return this.http.delete<void>(`/api/categories/${id}`);
  }

  products(categoryId?: string): Observable<Product[]> {
    let params = new HttpParams();
    if (categoryId) {
      params = params.set('categoryId', categoryId);
    }
    return this.http.get<Product[]>('/api/products', { params });
  }

  createProduct(payload: ProductRequest): Observable<Product> {
    return this.http.post<Product>('/api/products', payload);
  }

  updateProduct(id: string, payload: ProductRequest): Observable<Product> {
    return this.http.put<Product>(`/api/products/${id}`, payload);
  }

  deleteProduct(id: string): Observable<void> {
    return this.http.delete<void>(`/api/products/${id}`);
  }
}
