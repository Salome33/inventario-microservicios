import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { forkJoin } from 'rxjs';
import { UserProfile } from '../models/auth.models';
import { Movement, Product } from '../models/inventory.models';
import { AuthService } from '../services/auth.service';
import { CatalogService } from '../services/catalog.service';
import { InventoryService } from '../services/inventory.service';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="panel-grid">
      <article class="metric-card featured">
        <p class="label">Resumen general</p>
        <h2>{{ products.length }} productos registrados</h2>
        <p>Control visual del stock, catalogo y trazabilidad de entradas y salidas.</p>
      </article>

      <article class="metric-card">
        <p class="label">Stock total</p>
        <strong>{{ totalStock }}</strong>
      </article>

      <article class="metric-card">
        <p class="label">Movimientos recientes</p>
        <strong>{{ movements.length }}</strong>
      </article>

      @if (isAdmin) {
        <article class="metric-card">
          <p class="label">Usuarios activos</p>
          <strong>{{ activeUsers }}</strong>
        </article>
      }
    </section>

    <section class="content-grid">
      <article class="surface-card">
        <div class="section-head">
          <div>
            <p class="label">Alertas</p>
            <h3>Productos con stock comprometido</h3>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>SKU</th>
                <th>Categoria</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              @for (product of lowStockProducts; track product.id) {
                <tr>
                  <td>{{ product.name }}</td>
                  <td>{{ product.sku }}</td>
                  <td>{{ product.categoryName }}</td>
                  <td><span class="pill danger">{{ product.stock }}</span></td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="4" class="empty">No hay productos en zona critica.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </article>

      <article class="surface-card">
        <div class="section-head">
          <div>
            <p class="label">Actividad</p>
            <h3>Ultimos movimientos</h3>
          </div>
        </div>

        <div class="activity-list">
          @for (movement of recentMovements; track movement.id) {
            <div class="activity-item">
              <div>
                <strong>{{ movement.productName }}</strong>
                <p>{{ movement.createdByEmail }}</p>
              </div>
              <div class="activity-meta">
                <span class="pill" [class.success]="movement.type === 'ENTRY'" [class.warning]="movement.type === 'EXIT'">
                  {{ movement.type }}
                </span>
                <small>{{ movement.occurredAt | date:'short' }}</small>
              </div>
            </div>
          } @empty {
            <p class="empty">Aun no hay movimientos registrados.</p>
          }
        </div>
      </article>
    </section>

    <section class="surface-card welcome-card">
      <p class="label">Sesion actual</p>
      <h3>{{ user?.name }}</h3>
      <p>
        Perfil {{ user?.role }} con acceso {{ isAdmin ? 'a administracion, reportes y seguridad' : 'a consulta y operacion diaria' }}.
      </p>
    </section>
  `,
  styles: [`
    .panel-grid,
    .content-grid {
      display: grid;
      gap: 20px;
    }

    .panel-grid {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      margin-bottom: 20px;
    }

    .content-grid {
      grid-template-columns: 1.1fr 0.9fr;
      margin-bottom: 20px;
    }

    .metric-card,
    .surface-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 28px;
      box-shadow: var(--shadow);
    }

    .metric-card {
      padding: 22px;
    }

    .metric-card strong {
      display: block;
      margin-top: 10px;
      font-size: 2.1rem;
    }

    .featured {
      grid-column: span 2;
      background: linear-gradient(135deg, rgba(8, 58, 67, 0.96), rgba(26, 90, 96, 0.92));
      color: #f5fbfb;
    }

    .label {
      margin: 0 0 8px;
      text-transform: uppercase;
      letter-spacing: 0.16em;
      font-size: 0.74rem;
      color: var(--muted);
    }

    .featured .label {
      color: rgba(255, 255, 255, 0.75);
    }

    .surface-card {
      padding: 22px;
    }

    .section-head h3,
    .metric-card h2,
    .welcome-card h3 {
      margin: 0;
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

    .pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 68px;
      padding: 8px 10px;
      border-radius: 999px;
      background: rgba(8, 58, 67, 0.1);
    }

    .pill.success {
      background: rgba(66, 145, 116, 0.16);
      color: #256548;
    }

    .pill.warning,
    .pill.danger {
      background: rgba(190, 61, 61, 0.14);
      color: #9e2f2f;
    }

    .activity-list {
      display: grid;
      gap: 14px;
    }

    .activity-item {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      padding-bottom: 14px;
      border-bottom: 1px solid rgba(8, 58, 67, 0.08);
    }

    .activity-item p,
    .activity-meta small {
      margin: 6px 0 0;
      color: var(--muted);
    }

    .activity-meta {
      text-align: right;
    }

    .empty {
      color: var(--muted);
    }

    @media (max-width: 1100px) {
      .panel-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .content-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 720px) {
      .panel-grid {
        grid-template-columns: 1fr;
      }

      .featured {
        grid-column: auto;
      }
    }
  `]
})
export class DashboardPageComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly catalogService = inject(CatalogService);
  private readonly inventoryService = inject(InventoryService);
  private readonly userService = inject(UserService);

  user: UserProfile | null = null;
  isAdmin = false;
  products: Product[] = [];
  movements: Movement[] = [];
  activeUsers = 0;

  ngOnInit(): void {
    this.user = this.authService.currentUser();
    this.isAdmin = this.authService.hasRole('ADMIN');

    const requests = {
      products: this.catalogService.products(),
      movements: this.inventoryService.movements()
    };

    forkJoin(requests).subscribe({
      next: ({ products, movements }) => {
        this.products = products;
        this.movements = movements;
      }
    });

    if (this.isAdmin) {
      this.userService.users().subscribe({
        next: (users) => {
          this.activeUsers = users.filter((user) => user.status === 'ACTIVE').length;
        }
      });
    }
  }

  get totalStock(): number {
    return this.products.reduce((sum, product) => sum + product.stock, 0);
  }

  get lowStockProducts(): Product[] {
    return this.products.filter((product) => product.stock <= 10).slice(0, 6);
  }

  get recentMovements(): Movement[] {
    return [...this.movements].slice(0, 6);
  }
}
