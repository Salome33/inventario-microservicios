import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserProfile } from '../models/auth.models';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand">
          <span class="brand-badge">IQ</span>
          <div>
            <p>Inventario</p>
            <strong>Quantum Stock</strong>
          </div>
        </div>

        <nav class="nav">
          <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
          <a routerLink="/products" routerLinkActive="active">Productos</a>
          <a routerLink="/movements" routerLinkActive="active">Movimientos</a>
          @if (isAdmin) {
            <a routerLink="/categories" routerLinkActive="active">Categorias</a>
            <a routerLink="/reports" routerLinkActive="active">Reportes</a>
            <a routerLink="/users" routerLinkActive="active">Usuarios</a>
          }
        </nav>

        <div class="sidebar-card">
          <p class="card-label">Experiencia</p>
          <h3>Paleta orientada a confianza y control</h3>
          <p>
            Azul petroleo para estabilidad, verde operativo para stock sano y arena clara para
            mantener lectura comoda en jornadas largas.
          </p>
        </div>
      </aside>

      <main class="content">
        <header class="topbar">
          <div>
            <p class="eyebrow">Panel operacional</p>
            <h1>Control de inventario y trazabilidad</h1>
          </div>

          <div class="user-card" *ngIf="user">
            <div>
              <strong>{{ user.name }}</strong>
              <p>{{ user.email }} · {{ user.role }}</p>
            </div>
            <button class="btn btn-secondary" type="button" (click)="logout()">Salir</button>
          </div>
        </header>

        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .shell {
      display: grid;
      grid-template-columns: 292px minmax(0, 1fr);
      min-height: 100vh;
    }

    .sidebar {
      padding: 28px;
      color: #eef5f7;
      background:
        radial-gradient(circle at top, rgba(96, 174, 164, 0.28), transparent 22%),
        linear-gradient(180deg, #083a43 0%, #0f4e58 100%);
      position: sticky;
      top: 0;
      height: 100vh;
      display: flex;
      flex-direction: column;
      gap: 28px;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .brand p,
    .brand strong,
    .sidebar-card p,
    .user-card p,
    .eyebrow {
      margin: 0;
    }

    .brand-badge {
      width: 48px;
      height: 48px;
      border-radius: 16px;
      display: grid;
      place-items: center;
      background: rgba(255, 255, 255, 0.12);
      font-weight: 700;
    }

    .nav {
      display: grid;
      gap: 10px;
    }

    .nav a {
      color: rgba(238, 245, 247, 0.82);
      text-decoration: none;
      padding: 12px 14px;
      border-radius: 16px;
      transition: background 160ms ease, transform 160ms ease;
    }

    .nav a:hover,
    .nav a.active {
      background: rgba(255, 255, 255, 0.12);
      transform: translateX(2px);
    }

    .sidebar-card {
      margin-top: auto;
      padding: 18px;
      border-radius: 24px;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.12);
    }

    .card-label,
    .eyebrow {
      font-size: 0.76rem;
      text-transform: uppercase;
      letter-spacing: 0.18em;
      color: var(--teal-soft);
    }

    .content {
      padding: 28px;
    }

    .topbar {
      display: flex;
      justify-content: space-between;
      gap: 20px;
      align-items: center;
      margin-bottom: 24px;
    }

    h1 {
      margin: 8px 0 0;
      font-size: clamp(2rem, 4vw, 3.4rem);
      line-height: 0.95;
    }

    .user-card {
      display: flex;
      align-items: center;
      gap: 16px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 22px;
      padding: 14px 16px;
      box-shadow: var(--shadow);
    }

    @media (max-width: 960px) {
      .shell {
        grid-template-columns: 1fr;
      }

      .sidebar {
        position: static;
        height: auto;
      }

      .content,
      .sidebar {
        padding: 20px;
      }

      .topbar {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  `]
})
export class ShellComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  user: UserProfile | null = null;
  isAdmin = false;

  ngOnInit(): void {
    this.user = this.authService.currentUser();
    this.isAdmin = this.authService.hasRole('ADMIN');

    if (!this.user) {
      this.authService.loadProfile().subscribe({
        next: (user) => {
          this.user = user;
          this.isAdmin = user.role === 'ADMIN';
        },
        error: () => this.authService.logout()
      });
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth']);
  }
}
