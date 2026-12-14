import { InvoiceStatus, Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { badRequest, notFound } from '../../lib/errors';
import { pageMeta, skipTake } from '../../lib/pagination';
import { invalidateDashboard, recordActivity } from '../../lib/activity';
import type { z } from 'zod';
import type {
  addPaymentSchema,
  createInvoiceSchema,
  listInvoicesQuerySchema,
  listPaymentsQuerySchema,
} from './billing.schemas';

type ListInvoices = z.infer<typeof listInvoicesQuerySchema>;
type CreateInvoice = z.infer<typeof createInvoiceSchema>;
type AddPayment = z.infer<typeof addPaymentSchema>;
type ListPayments = z.infer<typeof listPaymentsQuerySchema>;

async function defaultBranchId(salonId: string, preferred?: string) {
  if (preferred) {
    const branch = await prisma.branch.findFirst({
      where: { id: preferred, salonId, deletedAt: null },
    });
    if (!branch) throw badRequest('INVALID_BRANCH', 'Branch not found');
    return branch.id;
  }
  const branch = await prisma.branch.findFirst({
    where: { salonId, deletedAt: null, isActive: true },
    orderBy: { createdAt: 'asc' },
  });
  if (!branch) throw badRequest('NO_BRANCH', 'No active branch');
  return branch.id;
}

async function nextInvoiceNumber(salonId: string) {
  const count = await prisma.invoice.count({ where: { salonId } });
  return `INV-${1000 + count + 1}`;
}

function money(n: number) {
  return Math.round(n * 100) / 100;
}

const invoiceInclude = {
  customer: { select: { id: true, name: true, mobile: true } },
  items: true,
  payments: true,
  branch: { select: { id: true, name: true } },
} as const;

export async function listInvoices(salonId: string, query: ListInvoices) {
  const where: Prisma.InvoiceWhereInput = {
    salonId,
    ...(query.status ? { status: query.status } : {}),
    ...(query.customerId ? { customerId: query.customerId } : {}),
    ...(query.branchId ? { branchId: query.branchId } : {}),
    ...(query.from || query.to
      ? {
          createdAt: {
            ...(query.from ? { gte: new Date(query.from) } : {}),
            ...(query.to ? { lte: new Date(query.to) } : {}),
          },
        }
      : {}),
    ...(query.q
      ? {
          OR: [
            { invoiceNumber: { contains: query.q, mode: 'insensitive' } },
            { customer: { name: { contains: query.q, mode: 'insensitive' } } },
          ],
        }
      : {}),
  };

  const { skip, take } = skipTake(query.page, query.limit);
  const [total, data] = await Promise.all([
    prisma.invoice.count({ where }),
    prisma.invoice.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take,
      include: invoiceInclude,
    }),
  ]);

  return { data, meta: pageMeta(total, query.page, query.limit) };
}

export async function getInvoice(salonId: string, id: string) {
  const invoice = await prisma.invoice.findFirst({
    where: { id, salonId },
    include: invoiceInclude,
  });
  if (!invoice) throw notFound('Invoice');
  return invoice;
}

export async function createInvoice(salonId: string, userId: string, body: CreateInvoice) {
  const customer = await prisma.customer.findFirst({
    where: { id: body.customerId, salonId, deletedAt: null },
  });
  if (!customer) throw badRequest('INVALID_CUSTOMER', 'Customer not found');

  const branchId = await defaultBranchId(salonId, body.branchId);
  const settings = await prisma.salonSettings.findUnique({ where: { salonId } });
  const taxConfig = (settings?.taxConfig ?? {}) as { gstPercent?: number };
  const taxPercent = body.taxPercent ?? taxConfig.gstPercent ?? 18;

  const lines = body.items.map((item) => {
    const lineSub = money(item.qty * item.unitPrice - item.discountAmount);
    const taxAmount = item.taxAmount ?? money(lineSub * (taxPercent / 100));
    return {
      ...item,
      taxAmount,
      lineTotal: money(lineSub + taxAmount),
    };
  });

  const subtotal = money(lines.reduce((s, l) => s + l.qty * l.unitPrice, 0));
  const itemDiscounts = money(lines.reduce((s, l) => s + l.discountAmount, 0));
  const discountTotal = money(itemDiscounts + body.discountTotal);
  const taxTotal = money(lines.reduce((s, l) => s + l.taxAmount, 0));
  const grandTotal = money(subtotal - discountTotal + taxTotal);

  const invoice = await prisma.invoice.create({
    data: {
      salonId,
      branchId,
      customerId: body.customerId,
      appointmentId: body.appointmentId,
      invoiceNumber: await nextInvoiceNumber(salonId),
      status: body.status,
      subtotal,
      discountTotal,
      taxTotal,
      grandTotal,
      currency: settings?.currency ?? 'INR',
      issuedAt: body.status === 'open' ? new Date() : null,
      createdBy: userId,
      items: {
        create: lines.map((l) => ({
          itemType: l.itemType,
          refId: l.refId,
          description: l.description,
          qty: l.qty,
          unitPrice: l.unitPrice,
          taxAmount: l.taxAmount,
          discountAmount: l.discountAmount,
          lineTotal: l.lineTotal,
        })),
      },
    },
    include: invoiceInclude,
  });

  await invalidateDashboard(salonId);
  return invoice;
}

export async function addPayment(
  salonId: string,
  userId: string,
  invoiceId: string,
  body: AddPayment,
) {
  const invoice = await getInvoice(salonId, invoiceId);
  if (invoice.status === 'void' || invoice.status === 'draft') {
    throw badRequest('INVALID_INVOICE', 'Cannot pay this invoice');
  }

  const paid = invoice.payments.reduce((s, p) => s + Number(p.amount), 0);
  const balance = money(Number(invoice.grandTotal) - paid);
  if (body.amount - balance > 0.009) {
    throw badRequest('OVERPAY', `Payment exceeds balance ₹${balance}`);
  }

  const payment = await prisma.$transaction(async (tx) => {
    const created = await tx.payment.create({
      data: {
        salonId,
        branchId: invoice.branchId,
        invoiceId,
        amount: body.amount,
        method: body.method,
        gatewayRef: body.gatewayRef,
        paidAt: body.paidAt ? new Date(body.paidAt) : new Date(),
        receivedBy: userId,
      },
    });

    const newPaid = money(paid + body.amount);
    let status: InvoiceStatus = 'partial';
    if (newPaid >= Number(invoice.grandTotal) - 0.009) status = 'paid';
    else if (newPaid <= 0) status = 'open';

    await tx.invoice.update({
      where: { id: invoiceId },
      data: { status },
    });

    return created;
  });

  await recordActivity(
    salonId,
    'payment.received',
    `Payment received: ₹${body.amount}`,
    { invoiceId, paymentId: payment.id },
  );
  await invalidateDashboard(salonId);
  return payment;
}

export async function listPayments(salonId: string, query: ListPayments) {
  const where: Prisma.PaymentWhereInput = {
    salonId,
    ...(query.method ? { method: query.method } : {}),
    ...(query.branchId ? { branchId: query.branchId } : {}),
    ...(query.from || query.to
      ? {
          paidAt: {
            ...(query.from ? { gte: new Date(query.from) } : {}),
            ...(query.to ? { lte: new Date(query.to) } : {}),
          },
        }
      : {}),
  };

  const { skip, take } = skipTake(query.page, query.limit);
  const [total, data] = await Promise.all([
    prisma.payment.count({ where }),
    prisma.payment.findMany({
      where,
      orderBy: { paidAt: 'desc' },
      skip,
      take,
      include: {
        invoice: {
          select: {
            id: true,
            invoiceNumber: true,
            customer: { select: { id: true, name: true } },
          },
        },
      },
    }),
  ]);

  return { data, meta: pageMeta(total, query.page, query.limit) };
}
