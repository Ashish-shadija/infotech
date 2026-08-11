import { z } from 'zod';

// ── Enums (must match Prisma schema) ─────────────────────────────────────────

export const CustomerTypeEnum = z.enum(['RETAILER', 'WHOLESALER', 'DISTRIBUTOR', 'MANUFACTURER', 'OTHER']);
export const CustomerStatusEnum = z.enum(['ACTIVE', 'INACTIVE', 'PROSPECT', 'BLOCKED']);

// ── Indian mobile: 10 digits, starts with 6-9 ────────────────────────────────
const mobileRegex = /^[6-9]\d{9}$/;

// ── GST: 15-char alphanumeric ─────────────────────────────────────────────────
const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

// ── Create Customer ───────────────────────────────────────────────────────────
export const createCustomerSchema = z.object({
  name:         z.string().min(1, 'Name is required').max(150),
  businessName: z.string().max(200).optional(),
  mobile:       z.string().regex(mobileRegex, 'Mobile must be a valid 10-digit Indian number'),
  email:        z.string().email('Invalid email format').optional().or(z.literal('')),
  gstNumber:    z
    .string()
    .regex(gstRegex, 'GST number must be 15-character valid format (e.g. 22AAAAA0000A1Z5)')
    .optional()
    .or(z.literal('')),
  customerType: CustomerTypeEnum.optional().default('RETAILER'),
  status:       CustomerStatusEnum.optional().default('ACTIVE'),
  creditLimit:  z.coerce.number().min(0, 'Credit limit cannot be negative').optional().default(0),
  address:      z.string().max(500).optional(),
  city:         z.string().max(100).optional(),
  state:        z.string().max(100).optional(),
  pincode:      z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits').optional().or(z.literal('')),
  notes:        z.string().max(2000).optional(),
  followUpDate: z.coerce.date().optional().nullable(),
  assignedToId: z.string().optional().nullable(),
});

// ── Update Customer (all fields optional) ─────────────────────────────────────
export const updateCustomerSchema = createCustomerSchema.partial();

// ── Add Follow-up ─────────────────────────────────────────────────────────────
export const addFollowUpSchema = z.object({
  note:         z.string().min(1, 'Note is required').max(2000),
  followUpDate: z.coerce.date().optional().nullable(),
});

export const listFollowUpsSchema = z.object({
  page:     z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(20),
});

// ── List Customers (query params) ─────────────────────────────────────────────
export const listCustomersSchema = z.object({
  page:         z.coerce.number().int().min(1).optional().default(1),
  pageSize:     z.coerce.number().int().min(1).max(100).optional().default(20),
  status:       CustomerStatusEnum.optional(),
  customerType: CustomerTypeEnum.optional(),
  search:       z.string().optional(),
});

// ── Inferred types ────────────────────────────────────────────────────────────
export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type AddFollowUpInput    = z.infer<typeof addFollowUpSchema>;
export type ListCustomersInput  = z.infer<typeof listCustomersSchema>;
export type ListFollowUpsInput  = z.infer<typeof listFollowUpsSchema>;
