import { z } from 'zod';
import { paginationQuerySchema } from '../../lib/pagination';

const paymentMethod = z.enum([
  'cash',
  'upi',
  'debit_card',
  'credit_card',
  'online',
  'bank_transfer',
]);

export const listInvoicesQuerySchema = paginationQuerySchema.extend({
  status: z.enum(['draft', 'open', 'partial', 'paid', 'void']).optional(),
  customerId: z.string().uuid().optional(),
  branchId: z.string().uuid().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

export const invoiceItemSchema = z.object({
  itemType: z.enum(['service', 'product', 'package']).default('service'),
  refId: z.string().uuid().optional(),
  description: z.string().trim().min(1).max(255),
  qty: z.number().positive().default(1),
  unitPrice: z.number().min(0),
  discountAmount: z.number().min(0).default(0),
  taxAmount: z.number().min(0).optional(),
});

export const createInvoiceSchema = z.object({
  branchId: z.string().uuid().optional(),
  customerId: z.string().uuid(),
  appointmentId: z.string().uuid().optional(),
  items: z.array(invoiceItemSchema).min(1),
  discountTotal: z.number().min(0).default(0),
  taxPercent: z.number().min(0).max(100).optional(),
  status: z.enum(['draft', 'open']).default('open'),
});

export const addPaymentSchema = z.object({
  amount: z.number().positive(),
  method: paymentMethod,
  gatewayRef: z.string().max(100).optional(),
  paidAt: z.string().datetime().optional(),
});

export const listPaymentsQuerySchema = paginationQuerySchema.extend({
  method: paymentMethod.optional(),
  branchId: z.string().uuid().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

export const idParamsSchema = z.object({
  id: z.string().uuid(),
});
