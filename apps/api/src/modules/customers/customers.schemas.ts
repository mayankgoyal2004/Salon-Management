import { z } from 'zod';
import { paginationQuerySchema } from '../../lib/pagination';

export const listCustomersQuerySchema = paginationQuerySchema.extend({
  isActive: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
});

export const createCustomerSchema = z.object({
  name: z.string().trim().min(2).max(150),
  mobile: z.string().trim().min(8).max(20),
  email: z.string().trim().email().optional().or(z.literal('')),
  dateOfBirth: z
    .union([z.string().datetime(), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)])
    .optional(),
  gender: z.string().trim().max(20).optional(),
  preferences: z.string().max(2000).optional(),
  notes: z.string().max(5000).optional(),
});

export const updateCustomerSchema = createCustomerSchema.partial();

export const customerIdParamsSchema = z.object({
  id: z.string().uuid(),
});
