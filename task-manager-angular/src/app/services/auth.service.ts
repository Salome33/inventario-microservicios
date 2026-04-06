import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  UserProfile,
  UserRole
} from '../models/auth.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly tokenKey = 'inventory_access_token';
  private readonly refreshTokenKey = 'inventory_refresh_token';
  private readonly userKey = 'inventory_user';
  private readonly userSubject = new BehaviorSubject<UserProfile | null>(this.readStoredUser());

  readonly user$ = this.userSubject.asObservable();

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/login', payload).pipe(
      tap((response) => this.storeTokens(response)),
      tap(() => this.loadProfile().subscribe())
    );
  }

  register(payload: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/register', payload).pipe(
      tap((response) => this.storeTokens(response)),
      tap(() => this.loadProfile().subscribe())
    );
  }

  loadProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>('/api/auth/me').pipe(
      tap((user) => {
        localStorage.setItem(this.userKey, JSON.stringify(user));
        this.userSubject.next(user);
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.refreshTokenKey);
    localStorage.removeItem(this.userKey);
    this.userSubject.next(null);
    this.router.navigate(['/auth']);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem(this.tokenKey);
  }

  accessToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  currentUser(): UserProfile | null {
    return this.userSubject.value;
  }

  hasRole(role: UserRole): boolean {
    return this.currentUser()?.role === role;
  }

  hasAnyRole(roles: UserRole[]): boolean {
    return roles.includes(this.currentUser()?.role as UserRole);
  }

  private storeTokens(response: AuthResponse): void {
    localStorage.setItem(this.tokenKey, response.accessToken);
    localStorage.setItem(this.refreshTokenKey, response.refreshToken);
  }

  private readStoredUser(): UserProfile | null {
    const stored = localStorage.getItem(this.userKey);
    return stored ? (JSON.parse(stored) as UserProfile) : null;
  }
}
