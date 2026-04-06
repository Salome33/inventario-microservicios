import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserProfile } from '../models/auth.models';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-users-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="layout">
      <article class="surface-card">
        <p class="label">Seguridad</p>
        <h2>Crear usuario</h2>

        <form [formGroup]="form" (ngSubmit)="save()" class="form-grid">
          <label>Nombre<input formControlName="name" type="text" /></label>
          <label>Correo<input formControlName="email" type="email" /></label>
          <label>Contrasena<input formControlName="password" type="password" /></label>
          <label>
            Rol
            <select formControlName="role">
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </label>
          <button class="btn btn-primary" type="submit">Crear usuario</button>
        </form>
      </article>

      <article class="surface-card">
        <p class="label">Accesos</p>
        <h2>Usuarios registrados</h2>

        <div class="user-list">
          @for (user of users; track user.id) {
            <div class="user-row">
              <div>
                <strong>{{ user.name }}</strong>
                <p>{{ user.email }}</p>
              </div>
              <div class="control-group">
                <select [value]="user.role" (change)="changeRole(user.id, $any($event.target).value)">
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
                <select [value]="user.status" (change)="changeStatus(user.id, $any($event.target).value)">
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
            </div>
          } @empty {
            <p class="empty">No hay usuarios registrados.</p>
          }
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

    .label {
      text-transform: uppercase;
      letter-spacing: 0.16em;
      font-size: 0.74rem;
      color: var(--muted);
      margin: 0 0 8px;
    }

    .form-grid,
    .user-list {
      display: grid;
      gap: 14px;
    }

    label {
      display: grid;
      gap: 8px;
      font-weight: 600;
    }

    input,
    select {
      border: 1px solid rgba(8, 58, 67, 0.16);
      border-radius: 16px;
      padding: 12px 14px;
      font: inherit;
      background: #fffdfb;
    }

    .user-row {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      padding-bottom: 14px;
      border-bottom: 1px solid rgba(8, 58, 67, 0.08);
    }

    .user-row p,
    .empty {
      margin: 6px 0 0;
      color: var(--muted);
    }

    .control-group {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    @media (max-width: 980px) {
      .layout {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class UsersPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);

  users: UserProfile[] = [];

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    role: ['USER' as 'USER' | 'ADMIN', Validators.required]
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.userService.users().subscribe({
      next: (users) => this.users = users
    });
  }

  save(): void {
    this.userService.create(this.form.getRawValue()).subscribe({
      next: () => {
        this.form.reset({
          name: '',
          email: '',
          password: '',
          role: 'USER'
        });
        this.load();
      }
    });
  }

  changeRole(id: string, role: 'USER' | 'ADMIN'): void {
    this.userService.updateRole(id, { role }).subscribe({
      next: () => this.load()
    });
  }

  changeStatus(id: string, status: 'ACTIVE' | 'INACTIVE'): void {
    this.userService.updateStatus(id, { status }).subscribe({
      next: () => this.load()
    });
  }
}
