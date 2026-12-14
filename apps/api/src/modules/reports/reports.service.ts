import { prisma } from '../../lib/prisma';
import { badRequest } from '../../lib/errors';

function money(n: number) {
  return Math.round(n * 100) / 100;
}

export async function runReport(
  salonId: string,
  type: string,
  from: string,
  to: string,
  branchId?: string,
) {
  const range = { gte: new Date(from), lte: new Date(to) };
  const branchFilter = branchId ? { branchId } : {};

  switch (type) {
    case 'daily-sales': {
      const payments = await prisma.payment.findMany({
        where: { salonId, ...branchFilter, paidAt: range },
        select: { amount: true, paidAt: true, method: true },
      });
      const byDay = new Map<string, number>();
      for (const p of payments) {
        const key = p.paidAt.toISOString().slice(0, 10);
        byDay.set(key, money((byDay.get(key) ?? 0) + Number(p.amount)));
      }
      return {
        type,
        total: money(payments.reduce((s, p) => s + Number(p.amount), 0)),
        rows: [...byDay.entries()]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([date, revenue]) => ({ date, revenue })),
      };
    }
    case 'appointments': {
      const rows = await prisma.appointment.groupBy({
        by: ['status'],
        where: { salonId, ...branchFilter, scheduledStart: range },
        _count: { _all: true },
      });
      return {
        type,
        rows: rows.map((r) => ({ status: r.status, count: r._count._all })),
      };
    }
    case 'customers': {
      const created = await prisma.customer.count({
        where: { salonId, createdAt: range, deletedAt: null },
      });
      const active = await prisma.customer.count({
        where: { salonId, isActive: true, deletedAt: null },
      });
      return { type, newCustomers: created, activeCustomers: active };
    }
    case 'staff-performance': {
      const rows = await prisma.appointmentService.groupBy({
        by: ['employeeId'],
        where: {
          employeeId: { not: null },
          appointment: {
            salonId,
            ...branchFilter,
            status: 'completed',
            completedAt: range,
          },
        },
        _count: { _all: true },
        _sum: { priceSnapshot: true },
      });
      const employees = await prisma.employee.findMany({
        where: { id: { in: rows.map((r) => r.employeeId!).filter(Boolean) } },
        select: { id: true, name: true },
      });
      const map = new Map(employees.map((e) => [e.id, e.name]));
      return {
        type,
        rows: rows.map((r) => ({
          employeeId: r.employeeId,
          employeeName: map.get(r.employeeId!) ?? 'Unknown',
          completedServices: r._count._all,
          revenue: money(Number(r._sum.priceSnapshot ?? 0)),
        })),
      };
    }
    case 'service-sales': {
      const rows = await prisma.appointmentService.groupBy({
        by: ['serviceId'],
        where: {
          appointment: {
            salonId,
            ...branchFilter,
            status: 'completed',
            completedAt: range,
          },
        },
        _count: { _all: true },
        _sum: { priceSnapshot: true },
      });
      const services = await prisma.service.findMany({
        where: { id: { in: rows.map((r) => r.serviceId) } },
        select: { id: true, name: true },
      });
      const map = new Map(services.map((s) => [s.id, s.name]));
      return {
        type,
        rows: rows.map((r) => ({
          serviceId: r.serviceId,
          serviceName: map.get(r.serviceId) ?? 'Service',
          count: r._count._all,
          revenue: money(Number(r._sum.priceSnapshot ?? 0)),
        })),
      };
    }
    case 'payments': {
      const rows = await prisma.payment.groupBy({
        by: ['method'],
        where: { salonId, ...branchFilter, paidAt: range },
        _sum: { amount: true },
        _count: { _all: true },
      });
      return {
        type,
        rows: rows.map((r) => ({
          method: r.method,
          count: r._count._all,
          amount: money(Number(r._sum.amount ?? 0)),
        })),
      };
    }
    default:
      throw badRequest('UNKNOWN_REPORT', `Unknown report type: ${type}`);
  }
}
