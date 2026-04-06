import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Movement, MovementRequest, MovementType } from '../models/inventory.models';

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private readonly http = inject(HttpClient);

  movements(filters?: {
    productId?: string;
    type?: MovementType | '';
    from?: string;
    to?: string;
  }): Observable<Movement[]> {
    let params = new HttpParams();
    if (filters?.productId) {
      params = params.set('productId', filters.productId);
    }
    if (filters?.type) {
      params = params.set('type', filters.type);
    }
    if (filters?.from) {
      params = params.set('from', filters.from);
    }
    if (filters?.to) {
      params = params.set('to', filters.to);
    }
    return this.http.get<Movement[]>('/api/inventory/movements', { params });
  }

  registerEntry(payload: MovementRequest): Observable<Movement> {
    return this.http.post<Movement>('/api/inventory/entries', payload);
  }

  registerExit(payload: MovementRequest): Observable<Movement> {
    return this.http.post<Movement>('/api/inventory/exits', payload);
  }
}
