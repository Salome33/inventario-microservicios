import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Category, Product } from '../models/inventory.models';
import { AuthService } from '../services/auth.service';
import { CatalogService } from '../services/catalog.service';

@Component({
  selector: 'app-products-page',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <section class="toolbar surface-card">
      <div>
        <p class="label">Consulta de catalogo</p>
        <h2>Productos y niveles de stock</h2>
      </div>

      <div class="toolbar-actions">
        <input [(ngModel)]="search" type="search" placeholder="Buscar por nombre o SKU" />
        <select [(ngModel)]="categoryFilter">
          <option value="">Todas las categorias</option>
          @for (category of categories; track category.id) {
            <option [value]="category.id">{{ category.name }}</option>
          }
        </select>
      </div>
    </section>

    <section class="layout">
      @if (isAdmin) {
        <article class="surface-card form-card">
          <p class="label">Administracion</p>
          <h2>{{ editingId ? 'Editar producto' : 'Crear producto' }}</h2>

          <form [formGroup]="form" (ngSubmit)="save()" class="form-grid">
            <label>Nombre<input formControlName="name" type="text" /></label>
            <label>SKU<input formControlName="sku" type="text" /></label>
            <label>Descripcion<textarea formControlName="description" rows="4"></textarea></label>
            <label>
              Categoria
              <select formControlName="categoryId">
                <option value="">Selecciona</option>
                @for (category of categories; track category.id) {
                  <option [value]="category.id">{{ category.name }}</option>
                }
              </select>
            </label>
            <div class="double">
              <label>Precio<input formControlName="price" type="number" min="0" step="0.01" /></label>
              <label>Stock inicial<input formControlName="stock" type="number" min="0" /></label>
            </div>
            <label class="inline-check">
              <input formControlName="active" type="checkbox" />
              Producto activo
            </label>
            <div class="actions">
              <button class="btn btn-primary" type="submit">{{ editingId ? 'Actualizar' : 'Guardar producto' }}</button>
              <button *ngIf="editingId" class="btn btn-secondary" type="button" (click)="reset()">Cancelar</button>
            </div>
          </form>
        </article>
      }

      <article class="surface-card table-card" [class.full]="!isAdmin">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoria</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Estado</th>
                @if (isAdmin) {
                  <th>Acciones</th>
                }
              </tr>
            </thead>
            <tbody>
              @for (product of filteredProducts; track product.id) {
                <tr>
                  <td>
                    <strong>{{ product.name }}</strong>
                    <p>{{ product.sku }}</p>
                  </td>
                  <td>{{ product.categoryName }}</td>
                  <td>{{ product.price | currency:'COP':'symbol':'1.0-0' }}</td>
                  <td>{{ product.stock }}</td>
                  <td>
                    <span class="pill" [class.success]="product.active" [class.warning]="!product.active">
                      {{ product.active ? 'Activo' : 'Inactivo' }}
                    </span>
                  </td>
                  @if (isAdmin) {
                    <td class="actions">
                      <button class="btn btn-secondary" type="button" (click)="edit(product)">Editar</button>
                      <button class="btn btn-danger" type="button" (click)="remove(product.id)">Eliminar</button>
                    </td>
                  }
                </tr>
              } @empty {
                <tr>
                  <td [attr.colspan]="isAdmin ? 6 : 5" class="empty">No hay productos para mostrar.</td>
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
      grid-template-columns: 360px minmax(0, 1fr);
      gap: 20px;
    }

    .surface-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 28px;
      padding: 22px;
      box-shadow: var(--shadow);
    }

    .toolbar,
    .toolbar-actions,
    .double,
    .actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    .toolbar {
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .toolbar input,
    .toolbar select,
    .form-grid input,
    .form-grid select,
    .form-grid textarea {
      border: 1px solid rgba(8, 58, 67, 0.16);
      border-radius: 16px;
      padding: 12px 14px;
      font: inherit;
      background: #fffdfb;
    }

    .toolbar input {
      min-width: 240px;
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

    .inline-check {
      grid-template-columns: auto 1fr;
      align-items: center;
      font-weight: 600;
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

    td p,
    .label {
      margin: 0;
      color: var(--muted);
    }

    .label {
      text-transform: uppercase;
      letter-spacing: 0.16em;
      font-size: 0.74rem;
      margin-bottom: 8px;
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

    .table-card.full {
      grid-column: 1 / -1;
    }

    .empty {
      color: var(--muted);
    }

    @media (max-width: 1040px) {
      .layout {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ProductsPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly catalogService = inject(CatalogService);

  isAdmin = false;
  categories: Category[] = [];
  products: Product[] = [];
  editingId: string | null = null;
  search = '';
  categoryFilter = '';

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    sku: ['', Validators.required],
    description: [''],
    categoryId: ['', Validators.required],
    price: [0, Validators.required],
    stock: [0, Validators.required],
    active: [true]
  });

  ngOnInit(): void {
    this.isAdmin = this.authService.hasRole('ADMIN');
    this.load();
  }

  load(): void {
    this.catalogService.categories().subscribe({ next: (categories) => this.categories = categories });
    this.catalogService.products().subscribe({ next: (products) => this.products = products });
  }

  get filteredProducts(): Product[] {
    const term = this.search.trim().toLowerCase();
    return this.products.filter((product) => {
      const matchesCategory = !this.categoryFilter || product.categoryId === this.categoryFilter;
      const matchesSearch = !term
        || product.name.toLowerCase().includes(term)
        || product.sku.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }

  save(): void {
    const payload = this.form.getRawValue();
    const request$ = this.editingId
      ? this.catalogService.updateProduct(this.editingId, payload)
      : this.catalogService.createProduct(payload);

    request$.subscribe({
      next: () => {
        this.reset();
        this.load();
      }
    });
  }

  edit(product: Product): void {
    this.editingId = product.id;
    this.form.patchValue({
      name: product.name,
      sku: product.sku,
      description: product.description,
      categoryId: product.categoryId,
      price: product.price,
      stock: product.stock,
      active: product.active
    });
  }

  remove(id: string): void {
    if (!window.confirm('Se eliminara el producto seleccionado.')) {
      return;
    }

    this.catalogService.deleteProduct(id).subscribe({
      next: () => this.load()
    });
  }

  reset(): void {
    this.editingId = null;
    this.form.reset({
      name: '',
      sku: '',
      description: '',
      categoryId: '',
      price: 0,
      stock: 0,
      active: true
    });
  }
}
