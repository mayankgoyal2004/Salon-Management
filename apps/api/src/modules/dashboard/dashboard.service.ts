import { prisma } from '../../lib/prisma';
import { cacheGet, cacheSet } from '../../lib/redis';

const CACHE_TTL_SECONDS = 45;

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function endOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

function addDays(d: Date, days: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
}

function pctChange(current: number, previous: number) {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

function money(n: number) {
  return Math.round(n * 100) / 100;
}

export async function getDashboardSummary(salonId: string, branchId?: string) {
  const cacheKey = `dashboard:summary:${salonId}:${branchId ?? 'all'}`;
  const cached = await cacheGet<Awaited<ReturnType<typeof buildDashboardSummary>>>(cacheKey);
  if (cached) {
    return { ...cached, meta: { ...cached.meta, cache: 'HIT' as const } };
  }

  const summary = await buildDashboardSummary(salonId, branchId);
  await cacheSet(cacheKey, summary, CACHE_TTL_SECONDS);
  return { ...summary, meta: { ...summary.meta, cache: 'MISS' as const } };
}

async function buildDashboardSummary(salonId: string, branchId?: string) {
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const yesterdayStart = startOfDay(addDays(now, -1));
  const yesterdayEnd = endOfDay(addDays(now, -1));
  const weekStart = startOfDay(addDays(now, -6));
  const prevWeekStart = startOfDay(addDays(now, -13));
  const prevWeekEnd = endOfDay(addDays(now, -7));

  // Branch filter ready for future; Phase 1 typically omits it (all branches / default)
  const branchFilter = branchId ? { branchId } : {};

  const [
    salon,
    todayAppointments,
    yesterdayAppointments,
    totalCustomers,
    customersWeekAgo,
    activeStaff,
    staffWeekAgo,
    todayPayments,
    yesterdayPayments,
    weekPayments,
    upcoming,
    popularServices,
    recentActivity,
    performanceAppointments,
    performanceWalkins,
    performanceCancellations,
  ] = await Promise.all([
    prisma.salon.findUniqueOrThrow({ where: { id: salonId } }),
    prisma.appointment.count({
      where: {
        salonId,
        ...branchFilter,
        scheduledStart: { gte: todayStart, lte: todayEnd },
        status: { notIn: ['cancelled'] },
      },
    }),
    prisma.appointment.count({
      where: {
        salonId,
        ...branchFilter,
        scheduledStart: { gte: yesterdayStart, lte: yesterdayEnd },
        status: { notIn: ['cancelled'] },
      },
    }),
    prisma.customer.count({ where: { salonId, isActive: true, deletedAt: null } }),
    prisma.customer.count({
      where: {
        salonId,
        isActive: true,
        deletedAt: null,
        createdAt: { lte: prevWeekEnd },
      },
    }),
    prisma.employee.count({
      where: { salonId, employmentStatus: 'active', deletedAt: null },
    }),
    prisma.employee.count({
      where: {
        salonId,
        employmentStatus: 'active',
        deletedAt: null,
        createdAt: { lte: prevWeekEnd },
      },
    }),
    prisma.payment.aggregate({
      where: { salonId, ...branchFilter, paidAt: { gte: todayStart, lte: todayEnd } },
      _sum: { amount: true },
    }),
    prisma.payment.aggregate({
      where: { salonId, ...branchFilter, paidAt: { gte: yesterdayStart, lte: yesterdayEnd } },
      _sum: { amount: true },
    }),
    prisma.payment.findMany({
      where: { salonId, ...branchFilter, paidAt: { gte: weekStart, lte: todayEnd } },
      select: { amount: true, paidAt: true },
    }),
    prisma.appointment.findMany({
      where: {
        salonId,
        ...branchFilter,
        scheduledStart: { gte: now },
        status: { in: ['pending', 'confirmed', 'checked_in'] },
      },
      orderBy: { scheduledStart: 'asc' },
      take: 6,
      include: {
        customer: { select: { id: true, name: true } },
        services: {
          include: { service: { select: { name: true } } },
          orderBy: { sortOrder: 'asc' },
        },
      },
    }),
    prisma.appointmentService.groupBy({
      by: ['serviceId'],
      where: {
        appointment: {
          salonId,
          ...branchFilter,
          status: 'completed',
          completedAt: { gte: weekStart },
        },
      },
      _count: { serviceId: true },
      orderBy: { _count: { serviceId: 'desc' } },
      take: 3,
    }),
    prisma.activityEvent.findMany({
      where: { salonId },
      orderBy: { createdAt: 'desc' },
      take: 8,
    }),
    prisma.appointment.count({
      where: {
        salonId,
        ...branchFilter,
        scheduledStart: { gte: weekStart, lte: todayEnd },
        status: { notIn: ['cancelled'] },
      },
    }),
    prisma.appointment.count({
      where: {
        salonId,
        ...branchFilter,
        source: 'walkin',
        scheduledStart: { gte: weekStart, lte: todayEnd },
      },
    }),
    prisma.appointment.count({
      where: {
        salonId,
        ...branchFilter,
        status: 'cancelled',
        scheduledStart: { gte: weekStart, lte: todayEnd },
      },
    }),
  ]);

  const todayRevenue = money(Number(todayPayments._sum.amount ?? 0));
  const yesterdayRevenue = money(Number(yesterdayPayments._sum.amount ?? 0));

  // Bookings overview — last 7 days revenue by day
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const bookingsOverview = Array.from({ length: 7 }).map((_, i) => {
    const day = addDays(weekStart, i);
    const dayFrom = startOfDay(day);
    const dayTo = endOfDay(day);
    const amount = weekPayments
      .filter((p) => p.paidAt >= dayFrom && p.paidAt <= dayTo)
      .reduce((sum, p) => sum + Number(p.amount), 0);
    return {
      date: dayFrom.toISOString().slice(0, 10),
      label: dayLabels[dayFrom.getDay()],
      revenue: money(amount),
    };
  });

  const popularServiceIds = popularServices.map((p) => p.serviceId);
  const serviceRows = await prisma.service.findMany({
    where: { id: { in: popularServiceIds } },
  });
  const serviceMap = new Map(serviceRows.map((s) => [s.id, s]));

  const popular = popularServices.map((row) => {
    const svc = serviceMap.get(row.serviceId);
    return {
      id: row.serviceId,
      name: svc?.name ?? 'Service',
      price: money(Number(svc?.price ?? 0)),
      imageUrl: svc?.imageUrl ?? null,
      bookings: row._count.serviceId,
    };
  });

  // If popular is empty (fresh install edge), fall back to catalogue top prices
  const popularFallback =
    popular.length > 0
      ? popular
      : (
          await prisma.service.findMany({
            where: { salonId, isActive: true, deletedAt: null },
            orderBy: { price: 'desc' },
            take: 3,
          })
        ).map((s) => ({
          id: s.id,
          name: s.name,
          price: money(Number(s.price)),
          imageUrl: s.imageUrl,
          bookings: 0,
        }));

  const totalSlotsApprox = performanceAppointments + performanceCancellations || 1;
  const occupancy = Math.min(
    99,
    Math.round((performanceAppointments / totalSlotsApprox) * 100),
  );

  const firstName = (await prisma.user.findFirst({
    where: { ownedSalons: { some: { id: salonId } } },
    select: { fullName: true },
  }))?.fullName?.split(' ')[0] ?? 'Owner';

  return {
    welcome: {
      firstName,
      salonName: salon.name,
      headline: 'Manage Your Salon with Elegance & Ease.',
      tagline: 'Book. Manage. Grow.',
    },
    kpis: {
      todaysAppointments: {
        value: todayAppointments,
        changePercent: pctChange(todayAppointments, yesterdayAppointments),
      },
      totalCustomers: {
        value: totalCustomers,
        changePercent: pctChange(totalCustomers, customersWeekAgo),
      },
      activeStaff: {
        value: activeStaff,
        changePercent: pctChange(activeStaff, staffWeekAgo),
      },
      totalRevenue: {
        value: todayRevenue,
        changePercent: pctChange(todayRevenue, yesterdayRevenue),
        currency: 'INR',
      },
    },
    bookingsOverview,
    upcomingAppointments: upcoming.map((a) => ({
      id: a.id,
      customerName: a.customer.name,
      services: a.services.map((s) => s.service.name).join(' & '),
      time: a.scheduledStart.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
      scheduledStart: a.scheduledStart.toISOString(),
      status: a.status,
    })),
    popularServices: popularFallback,
    recentActivity: recentActivity.map((e) => ({
      id: e.id,
      type: e.type,
      title: e.title,
      createdAt: e.createdAt.toISOString(),
    })),
    performance: {
      occupancyPercent: occupancy,
      appointments: performanceAppointments,
      walkIns: performanceWalkins,
      cancellations: performanceCancellations,
    },
    meta: {
      generatedAt: new Date().toISOString(),
      branchId: branchId ?? null,
      cache: 'MISS' as const,
    },
  };
}
