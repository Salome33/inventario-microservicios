import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Category } from '../models/inventory.models';
import { CatalogService } from '../services/catalog.service';

@Component({
  selector: 'app-categories-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="two-column">
      <article class="surface-card">
        <p class="label">Gestion</p>
        <h2>{{ editingId ? 'Editar categoria' : 'Nueva categoria' }}</h2>

        <form [formGroup]="form" (ngSubmit)="save()" class="form-grid">
          <label>
            Nombre
            <input formControlName="name" type="text" placeholder="Bebidas" />
          </label>
          <label>
            Descripcion
            <textarea formControlName="description" rows="4" placeholder="Familia de productos"></textarea>
          </label>
          <div class="actions">
            <button class="btn btn-primary" type="submit">{{ editingId ? 'Actualizar' : 'Crear categoria' }}</button>
            <button *ngIf="editingId" class="btn btn-secondary" type="button" (click)="reset()">Cancelar</button>
          </div>
        </form>
      </article>

      <article class="surface-card">
        <p class="label">Catalogo</p>
        <h2>Categorias registradas</h2>
        <div class="list">
          @for (category of categories; track category.id) {
            <div class="row">
              <div>
                <strong>{{ category.name }}</strong>
                <p>{{ category.description }}</p>
              </div>
              <div class="actions compact">
                <button class="btn btn-secondary" type="button" (click)="edit(category)">Editar</button>
                <button class="btn btn-danger" type="button" (click)="remove(category.id)">Eliminar</button>
              </div>
            </div>
          } @empty {
            <p class="empty">Todavia no hay categorias.</p>
          }
        </div>
      </article>
    </section>
  `,
  styles: [`
    .two-column {
      display: grid;
      grid-template-columns: 0.95fr 1.05fr;
      gap: 20px;
    }

    .surface-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 28px;
      padding: 24px;
      box-shadow: var(--shadow);
    }

    h2,
    p {
      margin-top: 0;
    }

    .label {
      text-transform: uppercase;
      letter-spacing: 0.16em;
      font-size: 0.74rem;
      color: var(--muted);
      margin-bottom: 10px;
    }

    .form-grid,
    .list {
      display: grid;
      gap: 16px;
    }

    label {
      display: grid;
      gap: 8px;
      font-weight: 600;
    }

    input,
    textarea {
      border: 1px solid rgba(8, 58, 67, 0.16);
      border-radius: 16px;
      padding: 14px;
      font: inherit;
      background: #fffdfb;
    }

    .row {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      padding-bottom: 16px;
      border-bottom: 1px solid rgba(8, 58, 67, 0.08);
    }

    .row p,
    .empty {
      color: var(--muted);
    }

    .actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .compact {
      align-items: flex-start;
    }

    @media (max-width: 900px) {
      .two-column {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class CategoriesPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly catalogService = inject(CatalogService);

  categories: Category[] = [];
  editingId: string | null = null;

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    description: ['']
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.catalogService.categories().subscribe({
      next: (categories) => this.categories = categories
    });
  }

  save(): void {
    const payload = this.form.getRawValue();
    const request$ = this.editingId
      ? this.catalogService.updateCategory(this.editingId, payload)
      : this.catalogService.createCategory(payload);

    request$.subscribe({
      next: () => {
        this.reset();
        this.load();
      }
    });
  }

  edit(category: Category): void {
    this.editingId = category.id;
    this.form.patchValue({
      name: category.name,
      description: category.description
    });
  }

  remove(id: string): void {
    if (!window.confirm('Se eliminara la categoria seleccionada.')) {
      return;
    }

    this.catalogService.deleteCategory(id).subscribe({
      next: () => this.load()
    });
  }

  reset(): void {
    this.editingId = null;
    this.form.reset({ name: '', description: '' });
  }
}
