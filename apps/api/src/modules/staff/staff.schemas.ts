import { z } from 'zod';
import { paginationQuerySchema } from '../../lib/pagination';

export const listStaffQuerySchema = paginationQuerySchema.extend({
  status: z.enum(['active', 'inactive']).optional(),
  branchId: z.string().uuid().optional(),
});

export const createStaffSchema = z.object({
  name: z.string().trim().min(2).max(150),
  mobile: z.string().trim().min(8).max(20),
  email: z.string().trim().email().optional().or(z.literal('')),
  address: z.string().max(500).optional(),
  joiningDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  designation: z.string().trim().max(100).optional(),
  commissionPercentage: z.number().min(0).max(100).optional(),
  branchIds: z.array(z.string().uuid()).min(1),
  serviceIds: z.array(z.string().uuid()).default([]),
  employmentStatus: z.enum(['active', 'inactive']).default('active'),
});

export const updateStaffSchema = createStaffSchema.partial().extend({
  branchIds: z.array(z.string().uuid()).min(1).optional(),
  serviceIds: z.array(z.string().uuid()).optional(),
});

export const idParamsSchema = z.object({
  id: z.string().uuid(),
});
