import { getList, getOne, put } from './apiClient';

export interface Product {
  id:           string;
  name:         string;
  sku:          string;
  unitPrice:    number;
  currentStock: number;
  minStock:     number;
  unit:         string;
  isActive:     boolean;
  createdAt:    string;
  updatedAt:    string;
}

export interface ListProductsParams {
  page?:     number;
  pageSize?: number;
  search?:   string;
}

export const listProducts = (params: ListProductsParams = {}) =>
  getList<Product>('/api/v1/products', params as Record<string, unknown>);

export const getProduct = (id: string) =>
  getOne<Product>(`/api/v1/products/${id}`);

export const updateProductPrice = (id: string, unitPrice: number, name?: string) =>
  put<Product, { unitPrice: number; name?: string }>(`/api/v1/products/${id}/price`, { unitPrice, name });
