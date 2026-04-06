import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="auth-shell">
      <section class="auth-copy">
        <p class="eyebrow">Microservicios + Angular</p>
        <h1>Inventario con foco en control, claridad y velocidad operativa</h1>
        <p>
          Crea categorias, productos, movimientos con trazabilidad temporal, usuarios y reportes.
          El primer registro queda como administrador para habilitar la puesta en marcha.
        </p>

        <div class="insights">
          <article>
            <strong>Roles y guardias</strong>
            <span>Vistas separadas para administracion y operacion</span>
          </article>
          <article>
            <strong>UX responsive</strong>
            <span>Jerarquia visual limpia para escritorio y movil</span>
          </article>
          <article>
            <strong>Integracion real</strong>
            <span>Consumo directo del gateway con JWT</span>
          </article>
        </div>
      </section>

      <section class="auth-card">
        <div class="tabs">
          <button type="button" [class.active]="mode === 'login'" (click)="mode = 'login'">Ingresar</button>
          <button type="button" [class.active]="mode === 'register'" (click)="mode = 'register'">Registrarse</button>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" class="form">
          @if (mode === 'register') {
            <label>
              Nombre completo
              <input formControlName="name" type="text" placeholder="Laura Martinez" />
            </label>
          }

          <label>
            Correo
            <input formControlName="email" type="email" placeholder="admin@inventario.com" />
          </label>

          <label>
            Contrasena
            <input formControlName="password" type="password" placeholder="Secreto123" />
          </label>

          @if (errorMessage) {
            <p class="error">{{ errorMessage }}</p>
          }

          <button class="btn btn-primary btn-block" type="submit" [disabled]="loading || form.invalid">
            {{ loading ? 'Procesando...' : (mode === 'login' ? 'Entrar al panel' : 'Crear cuenta') }}
          </button>
        </form>
      </section>
    </div>
  `,
  styles: [`
    .auth-shell {
      min-height: 100vh;
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 28px;
      padding: 28px;
      align-items: center;
    }

    .auth-copy,
    .auth-card {
      background: var(--surface);
      border: 1px solid var(--border);
      box-shadow: var(--shadow);
      border-radius: 32px;
    }

    .auth-copy {
      padding: 44px;
      background:
        radial-gradient(circle at top right, rgba(38, 111, 115, 0.12), transparent 24%),
        var(--surface);
    }

    .eyebrow {
      text-transform: uppercase;
      letter-spacing: 0.18em;
      color: var(--accent);
      font-size: 0.78rem;
      margin: 0 0 12px;
    }

    h1 {
      margin: 0 0 18px;
      font-size: clamp(2.4rem, 4.5vw, 4.6rem);
      line-height: 0.96;
    }

    .auth-copy p {
      color: var(--muted);
      font-size: 1rem;
      max-width: 56ch;
    }

    .insights {
      display: grid;
      gap: 14px;
      margin-top: 28px;
    }

    .insights article {
      padding: 18px;
      border-radius: 22px;
      background: rgba(8, 58, 67, 0.06);
    }

    .insights strong,
    .insights span {
      display: block;
    }

    .insights span {
      margin-top: 6px;
      color: var(--muted);
    }

    .auth-card {
      padding: 28px;
    }

    .tabs {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      margin-bottom: 22px;
    }

    .tabs button {
      border: 0;
      border-radius: 18px;
      padding: 14px;
      background: rgba(8, 58, 67, 0.08);
      color: var(--text);
      cursor: pointer;
    }

    .tabs button.active {
      background: var(--ink);
      color: #f8fbfb;
    }

    .form {
      display: grid;
      gap: 16px;
    }

    label {
      display: grid;
      gap: 8px;
      font-weight: 600;
    }

    input {
      border: 1px solid rgba(8, 58, 67, 0.16);
      border-radius: 16px;
      padding: 14px 16px;
      font: inherit;
      background: #fffdfb;
    }

    .btn-block {
      width: 100%;
      justify-content: center;
    }

    .error {
      margin: 0;
      color: var(--danger);
      background: rgba(190, 61, 61, 0.1);
      border-radius: 14px;
      padding: 10px 12px;
    }

    @media (max-width: 900px) {
      .auth-shell {
        grid-template-columns: 1fr;
        padding: 18px;
      }

      .auth-copy,
      .auth-card {
        padding: 24px;
      }
    }
  `]
})
export class AuthPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  mode: 'login' | 'register' = 'login';
  loading = false;
  errorMessage = '';

  readonly form = this.fb.nonNullable.group({
    name: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  submit(): void {
    this.errorMessage = '';
    this.loading = true;

    const request$ = this.mode === 'login'
      ? this.authService.login({
          email: this.form.getRawValue().email,
          password: this.form.getRawValue().password
        })
      : this.authService.register({
          name: this.form.getRawValue().name.trim(),
          email: this.form.getRawValue().email,
          password: this.form.getRawValue().password
        });

    request$.subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (error) => {
        this.loading = false;
        this.errorMessage = error?.error?.message ?? error?.error?.error ?? 'No fue posible iniciar sesion.';
      },
      complete: () => {
        this.loading = false;
      }
    });
  }
}
