import { z } from 'zod';
import { paginationQuerySchema } from '../../lib/pagination';

const appointmentStatus = z.enum([
  'pending',
  'confirmed',
  'checked_in',
  'in_progress',
  'completed',
  'cancelled',
  'no_show',
]);

export const listAppointmentsQuerySchema = paginationQuerySchema.extend({
  status: appointmentStatus.optional(),
  branchId: z.string().uuid().optional(),
  customerId: z.string().uuid().optional(),
  employeeId: z.string().uuid().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  source: z.enum(['desk', 'walkin', 'online']).optional(),
});

export const appointmentServiceLineSchema = z.object({
  serviceId: z.string().uuid(),
  employeeId: z.string().uuid().optional(),
});

export const createAppointmentSchema = z.object({
  branchId: z.string().uuid().optional(),
  customerId: z.string().uuid(),
  scheduledStart: z.string().datetime(),
  notes: z.string().max(2000).optional(),
  source: z.enum(['desk', 'walkin', 'online']).default('desk'),
  services: z.array(appointmentServiceLineSchema).min(1),
  status: z.enum(['pending', 'confirmed', 'checked_in', 'in_progress']).optional(),
});

export const rescheduleAppointmentSchema = z.object({
  scheduledStart: z.string().datetime(),
  employeeId: z.string().uuid().optional(),
  services: z.array(appointmentServiceLineSchema).optional(),
});

export const cancelAppointmentSchema = z.object({
  reason: z.string().trim().max(500).optional(),
});

export const availabilityQuerySchema = z.object({
  branchId: z.string().uuid().optional(),
  serviceId: z.string().uuid(),
  employeeId: z.string().uuid().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const calendarQuerySchema = z.object({
  branchId: z.string().uuid().optional(),
  from: z.string().datetime(),
  to: z.string().datetime(),
});

export const idParamsSchema = z.object({
  id: z.string().uuid(),
});
