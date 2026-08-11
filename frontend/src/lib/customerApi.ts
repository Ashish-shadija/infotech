import { getList, getOne, post, put } from './apiClient';

// ── Types ─────────────────────────────────────────────────────────────────────

export type CustomerType = 'RETAILER' | 'WHOLESALER' | 'DISTRIBUTOR' | 'MANUFACTURER' | 'OTHER';
export type CustomerStatus = 'ACTIVE' | 'INACTIVE' | 'PROSPECT' | 'BLOCKED';

export interface Customer {
  id: string;
  name: string;
  businessName?: string | null;
  mobile: string;
  email?: string | null;
  gstNumber?: string | null;
  customerType: CustomerType;
  status: CustomerStatus;
  creditLimit: number;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  notes?: string | null;
  followUpDate?: string | null;
  assignedToId?: string | null;
  assignedTo?: { id: string; name: string } | null;
  followUps?: FollowUp[];
  createdAt: string;
  updatedAt: string;
}

export interface FollowUp {
  id: string;
  note: string;
  followUpDate?: string | null;
  createdAt: string;
  user: { id: string; name: string; role: string };
}

export interface CreateCustomerPayload {
  name: string;
  businessName?: string;
  mobile: string;
  email?: string;
  gstNumber?: string;
  customerType?: CustomerType;
  status?: CustomerStatus;
  creditLimit?: number;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  notes?: string;
  followUpDate?: string | null;
}

export interface ListCustomersParams {
  page?: number;
  pageSize?: number;
  status?: CustomerStatus;
  customerType?: CustomerType;
  search?: string;
}

// ── API calls ──────────────────────────────────────────────────────────────────

export const listCustomers = (params: ListCustomersParams = {}) =>
  getList<Customer>('/api/v1/customers', params as Record<string, unknown>);

export const getCustomer = (id: string) =>
  getOne<Customer>(`/api/v1/customers/${id}`);

export const createCustomer = (payload: CreateCustomerPayload) =>
  post<Customer, CreateCustomerPayload>('/api/v1/customers', payload);

export const updateCustomer = (id: string, payload: Partial<CreateCustomerPayload>) =>
  put<Customer, Partial<CreateCustomerPayload>>(`/api/v1/customers/${id}`, payload);

export const addFollowUp = (customerId: string, note: string, followUpDate?: string | null) =>
  post<FollowUp, { note: string; followUpDate?: string | null }>(
    `/api/v1/customers/${customerId}/followups`,
    { note, followUpDate },
  );

export const listFollowUps = (customerId: string) =>
  getOne<FollowUp[]>(`/api/v1/customers/${customerId}/followups`);
