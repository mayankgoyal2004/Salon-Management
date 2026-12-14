import {
  AppointmentStatus,
  Prisma,
} from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { AppError, badRequest, conflict, notFound } from '../../lib/errors';
import { pageMeta, skipTake } from '../../lib/pagination';
import { invalidateDashboard, recordActivity } from '../../lib/activity';
import type { z } from 'zod';
import type {
  cancelAppointmentSchema,
  createAppointmentSchema,
  listAppointmentsQuerySchema,
  rescheduleAppointmentSchema,
} from './appointments.schemas';

type ListQuery = z.infer<typeof listAppointmentsQuerySchema>;
type CreateBody = z.infer<typeof createAppointmentSchema>;
type RescheduleBody = z.infer<typeof rescheduleAppointmentSchema>;
type CancelBody = z.infer<typeof cancelAppointmentSchema>;

const ALLOWED_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  pending: ['confirmed', 'cancelled', 'checked_in'],
  confirmed: ['checked_in', 'cancelled', 'no_show', 'in_progress'],
  checked_in: ['in_progress', 'cancelled', 'no_show'],
  in_progress: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
  no_show: [],
};

async function defaultBranchId(salonId: string, preferred?: string) {
  if (preferred) {
    const branch = await prisma.branch.findFirst({
      where: { id: preferred, salonId, deletedAt: null, isActive: true },
    });
    if (!branch) throw badRequest('INVALID_BRANCH', 'Branch not found for salon');
    return branch.id;
  }
  const branch = await prisma.branch.findFirst({
    where: { salonId, deletedAt: null, isActive: true },
    orderBy: { createdAt: 'asc' },
  });
  if (!branch) throw badRequest('NO_BRANCH', 'Salon has no active branch');
  return branch.id;
}

async function loadServiceLines(salonId: string, lines: CreateBody['services']) {
  const serviceIds = lines.map((l) => l.serviceId);
  const services = await prisma.service.findMany({
    where: { salonId, id: { in: serviceIds }, deletedAt: null, isActive: true },
  });
  if (services.length !== serviceIds.length) {
    throw badRequest('INVALID_SERVICE', 'One or more services are invalid');
  }
  const map = new Map(services.map((s) => [s.id, s]));
  return lines.map((line) => {
    const service = map.get(line.serviceId)!;
    return {
      serviceId: service.id,
      employeeId: line.employeeId,
      priceSnapshot: service.price,
      durationMinutes: service.durationMinutes,
      name: service.name,
    };
  });
}

async function assertNoStaffConflict(
  salonId: string,
  employeeId: string,
  start: Date,
  end: Date,
  excludeAppointmentId?: string,
) {
  const overlap = await prisma.appointmentService.findFirst({
    where: {
      employeeId,
      appointment: {
        salonId,
        id: excludeAppointmentId ? { not: excludeAppointmentId } : undefined,
        status: { notIn: ['cancelled', 'no_show'] },
        scheduledStart: { lt: end },
        scheduledEnd: { gt: start },
      },
    },
    include: { appointment: { select: { id: true, scheduledStart: true } } },
  });

  if (overlap) {
    throw conflict('APPOINTMENT_CONFLICT', 'Staff is not available for the selected time');
  }
}

const detailInclude = {
  customer: { select: { id: true, name: true, mobile: true, email: true } },
  branch: { select: { id: true, name: true } },
  services: {
    include: {
      service: { select: { id: true, name: true, durationMinutes: true, price: true } },
      employee: { select: { id: true, name: true } },
    },
    orderBy: { sortOrder: 'asc' as const },
  },
};

export async function listAppointments(salonId: string, query: ListQuery) {
  const where: Prisma.AppointmentWhereInput = {
    salonId,
    ...(query.status ? { status: query.status } : {}),
    ...(query.branchId ? { branchId: query.branchId } : {}),
    ...(query.customerId ? { customerId: query.customerId } : {}),
    ...(query.source ? { source: query.source } : {}),
    ...(query.employeeId
      ? { services: { some: { employeeId: query.employeeId } } }
      : {}),
    ...(query.from || query.to
      ? {
          scheduledStart: {
            ...(query.from ? { gte: new Date(query.from) } : {}),
            ...(query.to ? { lte: new Date(query.to) } : {}),
          },
        }
      : {}),
    ...(query.q
      ? {
          OR: [
            { customer: { name: { contains: query.q, mode: 'insensitive' } } },
            { customer: { mobile: { contains: query.q } } },
            { notes: { contains: query.q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const { skip, take } = skipTake(query.page, query.limit);
  const [total, data] = await Promise.all([
    prisma.appointment.count({ where }),
    prisma.appointment.findMany({
      where,
      orderBy: { scheduledStart: 'asc' },
      skip,
      take,
      include: detailInclude,
    }),
  ]);

  return { data, meta: pageMeta(total, query.page, query.limit) };
}

export async function getAppointment(salonId: string, id: string) {
  const appointment = await prisma.appointment.findFirst({
    where: { id, salonId },
    include: detailInclude,
  });
  if (!appointment) throw notFound('Appointment');
  return appointment;
}

export async function createAppointment(
  salonId: string,
  userId: string,
  body: CreateBody,
) {
  const customer = await prisma.customer.findFirst({
    where: { id: body.customerId, salonId, deletedAt: null, isActive: true },
  });
  if (!customer) throw badRequest('INVALID_CUSTOMER', 'Customer not found');

  const branchId = await defaultBranchId(salonId, body.branchId);
  const lines = await loadServiceLines(salonId, body.services);
  const duration = lines.reduce((sum, l) => sum + l.durationMinutes, 0);
  const start = new Date(body.scheduledStart);
  const end = new Date(start.getTime() + duration * 60_000);

  for (const line of lines) {
    if (line.employeeId) {
      await assertNoStaffConflict(salonId, line.employeeId, start, end);
    }
  }

  const status = body.status ?? (body.source === 'walkin' ? 'checked_in' : 'confirmed');

  const appointment = await prisma.appointment.create({
    data: {
      salonId,
      branchId,
      customerId: body.customerId,
      status,
      scheduledStart: start,
      scheduledEnd: end,
      source: body.source,
      notes: body.notes,
      createdBy: userId,
      checkedInAt: status === 'checked_in' || status === 'in_progress' ? new Date() : null,
      services: {
        create: lines.map((line, index) => ({
          serviceId: line.serviceId,
          employeeId: line.employeeId,
          priceSnapshot: line.priceSnapshot,
          durationMinutes: line.durationMinutes,
          sortOrder: index,
          startAt: new Date(start.getTime() + index * 30 * 60_000),
          endAt: new Date(start.getTime() + (index + 1) * 30 * 60_000),
        })),
      },
    },
    include: detailInclude,
  });

  await recordActivity(
    salonId,
    'booking.created',
    `New booking received from ${customer.name}`,
    { appointmentId: appointment.id },
  );

  return appointment;
}

export async function rescheduleAppointment(
  salonId: string,
  id: string,
  body: RescheduleBody,
) {
  const existing = await getAppointment(salonId, id);
  if (['completed', 'cancelled', 'no_show'].includes(existing.status)) {
    throw badRequest('INVALID_STATUS', 'Cannot reschedule a closed appointment');
  }

  const servicePayload =
    body.services ??
    existing.services.map((s) => ({
      serviceId: s.serviceId,
      employeeId: body.employeeId ?? s.employeeId ?? undefined,
    }));

  const lines = await loadServiceLines(salonId, servicePayload);
  const duration = lines.reduce((sum, l) => sum + l.durationMinutes, 0);
  const start = new Date(body.scheduledStart);
  const end = new Date(start.getTime() + duration * 60_000);

  for (const line of lines) {
    if (line.employeeId) {
      await assertNoStaffConflict(salonId, line.employeeId, start, end, id);
    }
  }

  const appointment = await prisma.$transaction(async (tx) => {
    await tx.appointmentService.deleteMany({ where: { appointmentId: id } });
    return tx.appointment.update({
      where: { id },
      data: {
        scheduledStart: start,
        scheduledEnd: end,
        services: {
          create: lines.map((line, index) => ({
            serviceId: line.serviceId,
            employeeId: line.employeeId,
            priceSnapshot: line.priceSnapshot,
            durationMinutes: line.durationMinutes,
            sortOrder: index,
          })),
        },
      },
      include: detailInclude,
    });
  });

  await recordActivity(salonId, 'booking.rescheduled', `Appointment rescheduled`, {
    appointmentId: id,
  });
  await invalidateDashboard(salonId);
  return appointment;
}

export async function cancelAppointment(salonId: string, id: string, body: CancelBody) {
  const existing = await getAppointment(salonId, id);
  if (['completed', 'cancelled'].includes(existing.status)) {
    throw badRequest('INVALID_STATUS', 'Appointment cannot be cancelled');
  }

  const appointment = await prisma.appointment.update({
    where: { id },
    data: {
      status: 'cancelled',
      cancelledAt: new Date(),
      cancellationReason: body.reason,
    },
    include: detailInclude,
  });

  await recordActivity(salonId, 'booking.cancelled', `Appointment cancelled`, {
    appointmentId: id,
  });
  await invalidateDashboard(salonId);
  return appointment;
}

export async function transitionAppointment(
  salonId: string,
  id: string,
  next: AppointmentStatus,
) {
  const existing = await getAppointment(salonId, id);
  const allowed = ALLOWED_TRANSITIONS[existing.status] ?? [];
  if (!allowed.includes(next)) {
    throw new AppError(
      422,
      'INVALID_TRANSITION',
      `Cannot move from ${existing.status} to ${next}`,
    );
  }

  const appointment = await prisma.appointment.update({
    where: { id },
    data: {
      status: next,
      ...(next === 'checked_in' ? { checkedInAt: new Date() } : {}),
      ...(next === 'completed' ? { completedAt: new Date() } : {}),
    },
    include: detailInclude,
  });

  await invalidateDashboard(salonId);
  return appointment;
}

export async function calendarFeed(
  salonId: string,
  from: string,
  to: string,
  branchId?: string,
) {
  return prisma.appointment.findMany({
    where: {
      salonId,
      ...(branchId ? { branchId } : {}),
      scheduledStart: { gte: new Date(from), lte: new Date(to) },
      status: { not: 'cancelled' },
    },
    orderBy: { scheduledStart: 'asc' },
    include: detailInclude,
  });
}

export async function availability(
  salonId: string,
  opts: { serviceId: string; date: string; employeeId?: string; branchId?: string },
) {
  const service = await prisma.service.findFirst({
    where: { id: opts.serviceId, salonId, isActive: true, deletedAt: null },
  });
  if (!service) throw notFound('Service');

  const employees = await prisma.employee.findMany({
    where: {
      salonId,
      employmentStatus: 'active',
      deletedAt: null,
      ...(opts.employeeId ? { id: opts.employeeId } : {}),
      services: { some: { serviceId: opts.serviceId } },
      ...(opts.branchId
        ? { branches: { some: { branchId: opts.branchId } } }
        : {}),
    },
    select: { id: true, name: true },
  });

  const openings: Array<{ employeeId: string; employeeName: string; start: string; end: string }> =
    [];

  // Phase-1 slot grid: 10:00–19:00 IST every 30 minutes
  for (const employee of employees) {
    for (let hour = 10; hour < 19; hour++) {
      for (const minute of [0, 30]) {
        const start = new Date(
          `${opts.date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+05:30`,
        );
        const end = new Date(start.getTime() + service.durationMinutes * 60_000);
        const endHourIst = Number(
          new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            hour12: false,
          }).format(end),
        );
        if (endHourIst > 20) continue;

        try {
          await assertNoStaffConflict(salonId, employee.id, start, end);
          openings.push({
            employeeId: employee.id,
            employeeName: employee.name,
            start: start.toISOString(),
            end: end.toISOString(),
          });
        } catch {
          // conflict — skip slot
        }
      }
    }
  }

  return {
    serviceId: service.id,
    durationMinutes: service.durationMinutes,
    slots: openings,
  };
}
