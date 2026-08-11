import { z } from 'zod';

export const listStockMovementsSchema = z.object({
  page:      z.coerce.number().int().min(1).optional().default(1),
  pageSize:  z.coerce.number().int().min(1).max(100).optional().default(20),
  productId: z.string().min(1).optional(),
  type:      z.enum(['IN', 'OUT', 'ADJUSTMENT']).optional(),
});

export type ListStockMovementsInput = z.infer<typeof listStockMovementsSchema>;
