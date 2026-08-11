import { z } from 'zod';

export const ChallanStatusEnum = z.enum(['DRAFT', 'CONFIRMED', 'CANCELLED']);

export const challanItemInputSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  quantity:  z.coerce.number().int().min(1, 'Quantity must be greater than 0'),
});

export const createChallanSchema = z.object({
  customerId: z.string().min(1, 'Customer is required'),
  notes:      z.string().max(2000).optional(),
  items:      z.array(challanItemInputSchema).min(1, 'At least one item is required'),
});

export const updateChallanSchema = z.object({
  customerId: z.string().min(1).optional(),
  notes:      z.string().max(2000).optional(),
  items:      z.array(challanItemInputSchema).min(1, 'At least one item is required').optional(),
});

export const listChallansSchema = z.object({
  page:       z.coerce.number().int().min(1).optional().default(1),
  pageSize:   z.coerce.number().int().min(1).max(100).optional().default(20),
  status:     ChallanStatusEnum.optional(),
  customerId: z.string().optional(),
  search:     z.string().optional(),
});

export type ChallanItemInput = z.infer<typeof challanItemInputSchema>;
export type CreateChallanInput = z.infer<typeof createChallanSchema>;
export type UpdateChallanInput = z.infer<typeof updateChallanSchema>;
export type ListChallansInput = z.infer<typeof listChallansSchema>;
