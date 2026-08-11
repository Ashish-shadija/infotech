import { getList, getOne, post, put } from './apiClient';

export type ChallanStatus = 'DRAFT' | 'CONFIRMED' | 'CANCELLED';

export interface SalesChallanItem {
  id:                  string;
  productId:           string;
  quantity:            number;
  productNameSnapshot: string;
  productSkuSnapshot:  string;
  unitPriceSnapshot:   number;
  subtotal:            number;
}

export interface SalesChallan {
  id:            string;
  challanNumber: string;
  customerId:    string;
  status:        ChallanStatus;
  totalQuantity: number;
  totalAmount:   number;
  notes?:        string | null;
  createdById:   string;
  createdAt:     string;
  updatedAt:     string;
  customer: {
    id:            string;
    name:          string;
    businessName?: string | null;
    mobile:        string;
  };
  createdBy: {
    id:   string;
    name: string;
    role: string;
  };
  items?: SalesChallanItem[];
}

export interface ChallanItemInput {
  productId: string;
  quantity:  number;
}

export interface CreateChallanPayload {
  customerId: string;
  notes?:      string;
  items:       ChallanItemInput[];
}

export interface ListChallansParams {
  page?:       number;
  pageSize?:   number;
  status?:     ChallanStatus;
  customerId?: string;
  search?:     string;
}

export const listChallans = (params: ListChallansParams = {}) =>
  getList<SalesChallan>('/api/v1/challans', params as Record<string, unknown>);

export const getChallan = (id: string) =>
  getOne<SalesChallan>(`/api/v1/challans/${id}`);

export const createChallan = (payload: CreateChallanPayload) =>
  post<SalesChallan, CreateChallanPayload>('/api/v1/challans', payload);

export const updateChallan = (id: string, payload: Partial<CreateChallanPayload>) =>
  put<SalesChallan, Partial<CreateChallanPayload>>(`/api/v1/challans/${id}`, payload);

export const confirmChallan = (id: string) =>
  post<SalesChallan, Record<string, never>>(`/api/v1/challans/${id}/confirm`, {});

export const cancelChallan = (id: string) =>
  post<SalesChallan, Record<string, never>>(`/api/v1/challans/${id}/cancel`, {});
