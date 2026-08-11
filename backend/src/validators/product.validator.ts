import { z } from 'zod';

export const listProductsSchema = z.object({
  page:     z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(50),
  search:   z.string().optional(),
});

export const createProductSchema = z.object({
  name:         z.string().min(1, 'Product name is required').max(200),
  sku:          z.string().min(1, 'SKU is required').max(100),
  unitPrice:    z.coerce.number().min(0, 'Unit price cannot be negative'),
  currentStock: z.coerce.number().int().min(0).optional().default(0),
  minStock:     z.coerce.number().int().min(0).optional().default(0),
  unit:         z.string().min(1).max(20).optional().default('PCS'),
});

export const updateProductPriceSchema = z.object({
  unitPrice: z.coerce.number().min(0, 'Unit price cannot be negative'),
  name:      z.string().min(1).optional(),
});

export type ListProductsInput = z.infer<typeof listProductsSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
