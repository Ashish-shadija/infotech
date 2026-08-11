// ── Shared type definitions for the ERP/CRM backend ──────────────────────────

/** JWT payload structure */
export interface JwtPayload {
  sub: string;       // user ID
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

/** User roles for RBAC */
export type UserRole = 'ADMIN' | 'SALES' | 'WAREHOUSE' | 'ACCOUNTS';

/** Pagination parameters (from query string) */
export interface PaginationParams {
  page: number;
  pageSize: number;
}

/** Pagination meta returned in responses */
export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
}
