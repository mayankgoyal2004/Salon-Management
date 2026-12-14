import { z } from 'zod';

export const updateSalonProfileSchema = z.object({
  name: z.string().trim().min(2).max(200).optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
});

export const updateSettingsSchema = z.object({
  logoUrl: z.string().url().optional().nullable(),
  currency: z.string().length(3).optional(),
  taxConfig: z
    .object({
      gstPercent: z.number().min(0).max(100).optional(),
      inclusive: z.boolean().optional(),
    })
    .optional(),
  invoiceConfig: z.record(z.unknown()).optional(),
  appointmentConfig: z
    .object({
      slotMinutes: z.number().int().min(5).max(120).optional(),
      bufferMinutes: z.number().int().min(0).max(60).optional(),
      reminderHours: z.array(z.number().positive()).optional(),
    })
    .optional(),
  cancellationPolicy: z.record(z.unknown()).optional(),
  paymentConfig: z.record(z.unknown()).optional(),
  notificationConfig: z
    .object({
      email: z.boolean().optional(),
      sms: z.boolean().optional(),
      whatsapp: z.boolean().optional(),
      inApp: z.boolean().optional(),
    })
    .optional(),
});
