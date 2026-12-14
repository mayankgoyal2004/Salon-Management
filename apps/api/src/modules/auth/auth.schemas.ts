import { z } from 'zod';

export const loginSchema = z.object({
  emailOrPhone: z.string().trim().min(3).max(150),
  password: z.string().min(6).max(100),
  salonSlug: z.string().trim().min(2).max(100).optional(),
});
