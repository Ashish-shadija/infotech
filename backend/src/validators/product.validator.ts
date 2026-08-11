import { z } from 'zod';

export const listProductsSchema = z.object({
  page:     z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(50),
  search:   z.string().optional(),
});

export const updateProductPriceSchema = z.object({
  unitPrice: z.coerce.number().min(0, 'Unit price cannot be negative'),
  name:      z.string().min(1).optional(),
});

export type ListProductsInput = z.infer<typeof listProductsSchema>;
