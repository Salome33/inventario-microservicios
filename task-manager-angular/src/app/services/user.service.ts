import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { UserProfile } from '../models/auth.models';
import {
  CreateUserRequest,
  UpdateUserRoleRequest,
  UpdateUserStatusRequest
} from '../models/inventory.models';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);

  users(): Observable<UserProfile[]> {
    return this.http.get<UserProfile[]>('/api/users');
  }

  create(payload: CreateUserRequest): Observable<UserProfile> {
    return this.http.post<UserProfile>('/api/users', payload);
  }

  updateRole(id: string, payload: UpdateUserRoleRequest): Observable<UserProfile> {
    return this.http.put<UserProfile>(`/api/users/${id}/role`, payload);
  }

  updateStatus(id: string, payload: UpdateUserStatusRequest): Observable<UserProfile> {
    return this.http.put<UserProfile>(`/api/users/${id}/status`, payload);
  }
}
