import { z } from 'zod';

export const reportQuerySchema = z.object({
  from: z.string().datetime(),
  to: z.string().datetime(),
  branchId: z.string().uuid().optional(),
});

export const reportTypeParamsSchema = z.object({
  type: z.enum([
    'daily-sales',
    'appointments',
    'customers',
    'staff-performance',
    'service-sales',
    'payments',
  ]),
});
