import { z } from 'zod';

export const dashboardSummaryQuerySchema = z.object({
  branchId: z.string().uuid().optional(),
});
