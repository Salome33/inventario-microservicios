import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Product, ReportAudit } from '../models/inventory.models';
import { CatalogService } from '../services/catalog.service';
import { ReportService } from '../services/report.service';

@Component({
  selector: 'app-reports-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="surface-card hero">
      <div>
        <p class="label">Analitica operativa</p>
        <h2>Reportes administrativos</h2>
      </div>
      <div class="actions">
        <button class="btn btn-primary" type="button" (click)="loadStockReport()">Actualizar stock</button>
        <button class="btn btn-secondary" type="button" (click)="loadMovementReport()">Actualizar movimientos</button>
      </div>
    </section>

    <section class="surface-card filters">
      <div class="filter-row">
        <select [(ngModel)]="productId">
          <option value="">Todos los productos</option>
          @for (product of products; track product.id) {
            <option [value]="product.id">{{ product.name }}</option>
          }
        </select>
        <select [(ngModel)]="type">
          <option value="">Todos</option>
          <option value="ENTRY">Entradas</option>
          <option value="EXIT">Salidas</option>
        </select>
        <input [(ngModel)]="from" type="datetime-local" />
        <input [(ngModel)]="to" type="datetime-local" />
        <button class="btn btn-secondary" type="button" (click)="loadMovementReport()">Aplicar filtros</button>
      </div>
    </section>

    <section class="report-grid">
      <article class="surface-card">
        <p class="label">Reporte de stock</p>
        <h3>{{ stockReport?.totalProducts ?? 0 }} filas</h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoria</th>
                <th>Stock</th>
                <th>Precio</th>
              </tr>
            </thead>
            <tbody>
              @for (row of stockReport?.rows ?? []; track row.id) {
                <tr>
                  <td>{{ row.name }}</td>
                  <td>{{ row.categoryName }}</td>
                  <td>{{ row.stock }}</td>
                  <td>{{ row.price | currency:'COP':'symbol':'1.0-0' }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="4" class="empty">Genera el reporte para ver resultados.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </article>

      <article class="surface-card">
        <p class="label">Reporte de movimientos</p>
        <h3>{{ movementReport?.totalMovements ?? 0 }} registros</h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Tipo</th>
                <th>Cantidad</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              @for (row of movementReport?.rows ?? []; track row.id) {
                <tr>
                  <td>{{ row.productName }}</td>
                  <td>{{ row.type }}</td>
                  <td>{{ row.quantity }}</td>
                  <td>{{ row.occurredAt | date:'short' }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="4" class="empty">No hay datos para los filtros actuales.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </article>
    </section>

    <section class="surface-card">
      <p class="label">Auditoria</p>
      <h3>Historial de reportes generados</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Tipo</th>
              <th>Generado por</th>
              <th>Filtros</th>
              <th>Total</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            @for (audit of audits; track audit.id) {
              <tr>
                <td>{{ audit.reportType }}</td>
                <td>{{ audit.generatedByEmail }}</td>
                <td>{{ audit.filters }}</td>
                <td>{{ audit.totalRecords }}</td>
                <td>{{ audit.createdAt | date:'short' }}</td>
              </tr>
            } @empty {
              <tr>
                <td colspan="5" class="empty">No hay auditorias registradas aun.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
  styles: [`
    .surface-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 28px;
      padding: 22px;
      box-shadow: var(--shadow);
      margin-bottom: 20px;
    }

    .hero,
    .filter-row {
      display: flex;
      justify-content: space-between;
      gap: 14px;
      flex-wrap: wrap;
      align-items: center;
    }

    .report-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
    }

    .label {
      text-transform: uppercase;
      letter-spacing: 0.16em;
      font-size: 0.74rem;
      color: var(--muted);
      margin: 0 0 8px;
    }

    h2,
    h3 {
      margin-top: 0;
    }

    select,
    input {
      border: 1px solid rgba(8, 58, 67, 0.16);
      border-radius: 16px;
      padding: 12px 14px;
      font: inherit;
      background: #fffdfb;
    }

    table {
      width: 100%;
      border-collapse: collapse;
    }

    th,
    td {
      padding: 12px 10px;
      text-align: left;
      border-bottom: 1px solid rgba(8, 58, 67, 0.08);
    }

    .empty {
      color: var(--muted);
    }

    @media (max-width: 1040px) {
      .report-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ReportsPageComponent implements OnInit {
  private readonly catalogService = inject(CatalogService);
  private readonly reportService = inject(ReportService);

  products: Product[] = [];
  stockReport: any = null;
  movementReport: any = null;
  audits: ReportAudit[] = [];
  productId = '';
  type: 'ENTRY' | 'EXIT' | '' = '';
  from = '';
  to = '';

  ngOnInit(): void {
    this.catalogService.products().subscribe({ next: (products) => this.products = products });
    this.loadStockReport();
    this.loadMovementReport();
    this.loadAudits();
  }

  loadStockReport(): void {
    this.reportService.stockReport().subscribe({
      next: (report) => this.stockReport = report
    });
  }

  loadMovementReport(): void {
    this.reportService.movementReport({
      productId: this.productId || undefined,
      type: this.type,
      from: this.from ? new Date(this.from).toISOString() : undefined,
      to: this.to ? new Date(this.to).toISOString() : undefined
    }).subscribe({
      next: (report) => this.movementReport = report
    });
  }

  loadAudits(): void {
    this.reportService.audits().subscribe({
      next: (audits) => this.audits = audits
    });
  }
}
