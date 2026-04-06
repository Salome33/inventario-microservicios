import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { MovementReport, ReportAudit, ReportType, StockReport } from '../models/inventory.models';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly http = inject(HttpClient);

  stockReport(): Observable<StockReport> {
    return this.http.get<StockReport>('/api/reports/stock');
  }

  movementReport(filters?: {
    productId?: string;
    type?: ReportType | '';
    from?: string;
    to?: string;
  }): Observable<MovementReport> {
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
    return this.http.get<MovementReport>('/api/reports/movements', { params });
  }

  audits(): Observable<ReportAudit[]> {
    return this.http.get<ReportAudit[]>('/api/reports/audits');
  }
}
