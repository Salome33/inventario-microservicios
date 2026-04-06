import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Product } from '../models/inventory.models';
import { CatalogService } from '../services/catalog.service';
import { InventoryService } from '../services/inventory.service';

@Component({
  selector: 'app-movements-page',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <section class="layout">
      <article class="surface-card">
        <p class="label">Operacion</p>
        <h2>Registrar entrada o salida</h2>

        <div class="mode-switch">
          <button type="button" [class.active]="mode === 'ENTRY'" (click)="mode = 'ENTRY'">Entrada</button>
          <button type="button" [class.active]="mode === 'EXIT'" (click)="mode = 'EXIT'">Salida</button>
        </div>

        <form [formGroup]="form" (ngSubmit)="save()" class="form-grid">
          <label>
            Producto
            <select formControlName="productId">
              <option value="">Selecciona</option>
              @for (product of products; track product.id) {
                <option [value]="product.id">{{ product.name }} · {{ product.sku }}</option>
              }
            </select>
          </label>
          <div class="double">
            <label>Cantidad<input formControlName="quantity" type="number" min="1" /></label>
            <label>Fecha y hora<input formControlName="occurredAt" type="datetime-local" /></label>
          </div>
          <label>Referencia<input formControlName="reference" type="text" placeholder="FACT-001" /></label>
          <label>Notas<textarea formControlName="notes" rows="3" placeholder="Detalle del movimiento"></textarea></label>
          <button class="btn btn-primary" type="submit">
            {{ mode === 'ENTRY' ? 'Registrar entrada' : 'Registrar salida' }}
          </button>
        </form>
      </article>

      <article class="surface-card">
        <div class="filters">
          <div>
            <p class="label">Trazabilidad</p>
            <h2>Historial de movimientos</h2>
          </div>
          <div class="filter-row">
            <select [(ngModel)]="productFilter">
              <option value="">Todos los productos</option>
              @for (product of products; track product.id) {
                <option [value]="product.id">{{ product.name }}</option>
              }
            </select>
            <select [(ngModel)]="typeFilter">
              <option value="">Todos</option>
              <option value="ENTRY">Entradas</option>
              <option value="EXIT">Salidas</option>
            </select>
            <button class="btn btn-secondary" type="button" (click)="loadMovements()">Filtrar</button>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Tipo</th>
                <th>Cantidad</th>
                <th>Fecha</th>
                <th>Usuario</th>
              </tr>
            </thead>
            <tbody>
              @for (movement of movements; track movement.id) {
                <tr>
                  <td>
                    <strong>{{ movement.productName }}</strong>
                    <p>{{ movement.reference }}</p>
                  </td>
                  <td>
                    <span class="pill" [class.success]="movement.type === 'ENTRY'" [class.warning]="movement.type === 'EXIT'">
                      {{ movement.type }}
                    </span>
                  </td>
                  <td>{{ movement.quantity }}</td>
                  <td>{{ movement.occurredAt | date:'short' }}</td>
                  <td>{{ movement.createdByEmail }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="empty">No hay movimientos para mostrar.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </article>
    </section>
  `,
  styles: [`
    .layout {
      display: grid;
      grid-template-columns: 380px minmax(0, 1fr);
      gap: 20px;
    }

    .surface-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 28px;
      padding: 22px;
      box-shadow: var(--shadow);
    }

    .label,
    p {
      margin-top: 0;
    }

    .label {
      text-transform: uppercase;
      letter-spacing: 0.16em;
      font-size: 0.74rem;
      color: var(--muted);
      margin-bottom: 8px;
    }

    .mode-switch,
    .filter-row,
    .double {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .mode-switch {
      margin-bottom: 14px;
    }

    .mode-switch button {
      border: 0;
      border-radius: 18px;
      padding: 12px 16px;
      background: rgba(8, 58, 67, 0.08);
      cursor: pointer;
    }

    .mode-switch button.active {
      background: var(--ink);
      color: #f6fbfb;
    }

    .form-grid {
      display: grid;
      gap: 14px;
    }

    label {
      display: grid;
      gap: 8px;
      font-weight: 600;
    }

    input,
    select,
    textarea {
      border: 1px solid rgba(8, 58, 67, 0.16);
      border-radius: 16px;
      padding: 12px 14px;
      font: inherit;
      background: #fffdfb;
    }

    .filters {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      align-items: center;
      margin-bottom: 14px;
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

    td p {
      margin: 4px 0 0;
      color: var(--muted);
    }

    .pill {
      padding: 8px 10px;
      border-radius: 999px;
      background: rgba(8, 58, 67, 0.1);
    }

    .pill.success {
      background: rgba(66, 145, 116, 0.16);
      color: #256548;
    }

    .pill.warning {
      background: rgba(190, 61, 61, 0.14);
      color: #9e2f2f;
    }

    .empty {
      color: var(--muted);
    }

    @media (max-width: 1100px) {
      .layout {
        grid-template-columns: 1fr;
      }

      .filters {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  `]
})
export class MovementsPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly catalogService = inject(CatalogService);
  private readonly inventoryService = inject(InventoryService);

  mode: 'ENTRY' | 'EXIT' = 'ENTRY';
  products: Product[] = [];
  movements: any[] = [];
  productFilter = '';
  typeFilter: 'ENTRY' | 'EXIT' | '' = '';

  readonly form = this.fb.nonNullable.group({
    productId: ['', Validators.required],
    quantity: [1, Validators.required],
    occurredAt: ['', Validators.required],
    reference: [''],
    notes: ['']
  });

  ngOnInit(): void {
    this.catalogService.products().subscribe({ next: (products) => this.products = products });
    this.loadMovements();
  }

  loadMovements(): void {
    this.inventoryService.movements({
      productId: this.productFilter || undefined,
      type: this.typeFilter
    }).subscribe({
      next: (movements) => this.movements = movements
    });
  }

  save(): void {
    const raw = this.form.getRawValue();
    const payload = {
      ...raw,
      occurredAt: new Date(raw.occurredAt).toISOString()
    };

    const request$ = this.mode === 'ENTRY'
      ? this.inventoryService.registerEntry(payload)
      : this.inventoryService.registerExit(payload);

    request$.subscribe({
      next: () => {
        this.form.reset({
          productId: '',
          quantity: 1,
          occurredAt: '',
          reference: '',
          notes: ''
        });
        this.loadMovements();
        this.catalogService.products().subscribe({ next: (products) => this.products = products });
      }
    });
  }
}
