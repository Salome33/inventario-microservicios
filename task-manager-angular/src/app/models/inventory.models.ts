import { UserRole, UserStatus } from './auth.models';

export type MovementType = 'ENTRY' | 'EXIT';
export type ReportType = 'STOCK' | 'MOVEMENT' | 'ENTRY' | 'EXIT';

export interface Category {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface CategoryRequest {
  name: string;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  categoryId: string;
  categoryName: string;
  price: number;
  stock: number;
  active: boolean;
  createdAt: string;
}

export interface ProductRequest {
  name: string;
  sku: string;
  description: string;
  categoryId: string;
  price: number;
  stock: number;
  active: boolean;
}

export interface Movement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  type: MovementType;
  quantity: number;
  occurredAt: string;
  reference: string;
  notes: string;
  createdByUserId: string;
  createdByEmail: string;
  createdAt: string;
}

export interface MovementRequest {
  productId: string;
  quantity: number;
  occurredAt: string;
  reference: string;
  notes: string;
}

export interface StockReport {
  reportId: string;
  generatedAt: string;
  generatedBy: string;
  totalProducts: number;
  rows: Product[];
}

export interface MovementReport {
  reportId: string;
  generatedAt: string;
  generatedBy: string;
  productId: string | null;
  type: string;
  from: string | null;
  to: string | null;
  totalMovements: number;
  rows: Movement[];
}

export interface ReportAudit {
  id: string;
  reportType: ReportType;
  generatedByEmail: string;
  filters: string;
  totalRecords: number;
  createdAt: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface UpdateUserRoleRequest {
  role: UserRole;
}

export interface UpdateUserStatusRequest {
  status: UserStatus;
}
