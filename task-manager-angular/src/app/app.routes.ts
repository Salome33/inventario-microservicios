import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { guestGuard } from './guards/guest.guard';
import { roleGuard } from './guards/role.guard';
import { AuthPageComponent } from './pages/auth-page.component';
import { CategoriesPageComponent } from './pages/categories-page.component';
import { DashboardPageComponent } from './pages/dashboard-page.component';
import { MovementsPageComponent } from './pages/movements-page.component';
import { ProductsPageComponent } from './pages/products-page.component';
import { ReportsPageComponent } from './pages/reports-page.component';
import { ShellComponent } from './pages/shell.component';
import { UsersPageComponent } from './pages/users-page.component';

export const appRoutes: Routes = [
  {
    path: 'auth',
    component: AuthPageComponent,
    canActivate: [guestGuard]
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: DashboardPageComponent },
      { path: 'products', component: ProductsPageComponent },
      { path: 'movements', component: MovementsPageComponent },
      {
        path: 'categories',
        component: CategoriesPageComponent,
        canActivate: [roleGuard(['ADMIN'])]
      },
      {
        path: 'reports',
        component: ReportsPageComponent,
        canActivate: [roleGuard(['ADMIN'])]
      },
      {
        path: 'users',
        component: UsersPageComponent,
        canActivate: [roleGuard(['ADMIN'])]
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
