import { z } from 'zod';
import { paginationQuerySchema } from '../../lib/pagination';

export const listServicesQuerySchema = paginationQuerySchema.extend({
  categoryId: z.string().uuid().optional(),
  isActive: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
});

export const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  sortOrder: z.number().int().min(0).default(0),
});

export const updateCategorySchema = createCategorySchema.partial();

export const createServiceSchema = z.object({
  categoryId: z.string().uuid().optional().nullable(),
  name: z.string().trim().min(2).max(150),
  description: z.string().max(5000).optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  durationMinutes: z.number().int().min(5).max(24 * 60),
  price: z.number().min(0),
  isActive: z.boolean().optional().default(true),
});

export const updateServiceSchema = createServiceSchema.partial();

export const idParamsSchema = z.object({
  id: z.string().uuid(),
});
