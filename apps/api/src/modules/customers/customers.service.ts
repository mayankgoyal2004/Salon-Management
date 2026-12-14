import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { conflict, notFound } from '../../lib/errors';
import { pageMeta, skipTake } from '../../lib/pagination';
import { invalidateDashboard, recordActivity } from '../../lib/activity';
import type { z } from 'zod';
import type {
  createCustomerSchema,
  listCustomersQuerySchema,
  updateCustomerSchema,
} from './customers.schemas';

type ListQuery = z.infer<typeof listCustomersQuerySchema>;
type CreateBody = z.infer<typeof createCustomerSchema>;
type UpdateBody = z.infer<typeof updateCustomerSchema>;

function parseDob(value?: string) {
  if (!value) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(`${value}T00:00:00.000Z`);
  return new Date(value);
}

export async function listCustomers(salonId: string, query: ListQuery) {
  const where: Prisma.CustomerWhereInput = {
    salonId,
    deletedAt: null,
    ...(query.isActive === undefined ? {} : { isActive: query.isActive }),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: 'insensitive' } },
            { mobile: { contains: query.q } },
            { email: { contains: query.q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const { skip, take } = skipTake(query.page, query.limit);
  const [total, data] = await Promise.all([
    prisma.customer.count({ where }),
    prisma.customer.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
  ]);

  return { data, meta: pageMeta(total, query.page, query.limit) };
}

export async function getCustomer(salonId: string, id: string) {
  const customer = await prisma.customer.findFirst({
    where: { id, salonId, deletedAt: null },
  });
  if (!customer) throw notFound('Customer');

  const [appointmentCount, invoiceAgg] = await Promise.all([
    prisma.appointment.count({ where: { salonId, customerId: id } }),
    prisma.invoice.aggregate({
      where: { salonId, customerId: id, status: { in: ['paid', 'partial'] } },
      _sum: { grandTotal: true },
      _count: true,
    }),
  ]);

  return {
    ...customer,
    summary: {
      visits: appointmentCount,
      invoices: invoiceAgg._count,
      totalSpend: Number(invoiceAgg._sum.grandTotal ?? 0),
    },
  };
}

export async function createCustomer(salonId: string, body: CreateBody) {
  try {
    const customer = await prisma.customer.create({
      data: {
        salonId,
        name: body.name,
        mobile: body.mobile,
        email: body.email || null,
        dateOfBirth: parseDob(body.dateOfBirth),
        gender: body.gender,
        preferences: body.preferences,
        notes: body.notes,
      },
    });
    await recordActivity(salonId, 'customer.registered', `New customer registered: ${customer.name}`, {
      customerId: customer.id,
    });
    await invalidateDashboard(salonId);
    return customer;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw conflict('DUPLICATE_MOBILE', 'Customer mobile already exists for this salon');
    }
    throw err;
  }
}

export async function updateCustomer(salonId: string, id: string, body: UpdateBody) {
  await getCustomer(salonId, id);
  try {
    const customer = await prisma.customer.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.mobile !== undefined ? { mobile: body.mobile } : {}),
        ...(body.email !== undefined ? { email: body.email || null } : {}),
        ...(body.dateOfBirth !== undefined ? { dateOfBirth: parseDob(body.dateOfBirth) } : {}),
        ...(body.gender !== undefined ? { gender: body.gender } : {}),
        ...(body.preferences !== undefined ? { preferences: body.preferences } : {}),
        ...(body.notes !== undefined ? { notes: body.notes } : {}),
      },
    });
    await invalidateDashboard(salonId);
    return customer;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw conflict('DUPLICATE_MOBILE', 'Customer mobile already exists for this salon');
    }
    throw err;
  }
}

export async function deactivateCustomer(salonId: string, id: string) {
  await getCustomer(salonId, id);
  const customer = await prisma.customer.update({
    where: { id },
    data: { isActive: false, deletedAt: new Date() },
  });
  await invalidateDashboard(salonId);
  return customer;
}

export async function getCustomerHistory(salonId: string, id: string) {
  await getCustomer(salonId, id);
  const [appointments, invoices] = await Promise.all([
    prisma.appointment.findMany({
      where: { salonId, customerId: id },
      orderBy: { scheduledStart: 'desc' },
      take: 50,
      include: {
        services: { include: { service: { select: { name: true } } } },
      },
    }),
    prisma.invoice.findMany({
      where: { salonId, customerId: id },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { payments: true },
    }),
  ]);
  return { appointments, invoices };
}
