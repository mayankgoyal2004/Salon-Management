import cron from 'node-cron';
import { prisma } from '../lib/prisma';
import { logger } from '../lib/logger';
import { invalidateDashboard } from '../lib/activity';

let started = false;

/**
 * Phase-1 automation jobs for salon owner ops.
 * - Appointment reminders (enqueue notification rows)
 * - Birthday greetings
 * - Stale dashboard cache bust at midnight
 */
export function startCronJobs() {
  if (started) return;
  started = true;

  // Every 15 minutes — appointment reminders ~2h ahead
  cron.schedule('*/15 * * * *', async () => {
    const job = 'appointment-reminders';
    try {
      const now = new Date();
      const windowStart = new Date(now.getTime() + 2 * 60 * 60_000);
      const windowEnd = new Date(windowStart.getTime() + 15 * 60_000);

      const upcoming = await prisma.appointment.findMany({
        where: {
          status: { in: ['pending', 'confirmed'] },
          scheduledStart: { gte: windowStart, lt: windowEnd },
        },
        include: {
          customer: { select: { id: true, name: true, mobile: true, email: true, userId: true } },
        },
        take: 200,
      });

      const recentReminders = await prisma.notification.findMany({
        where: {
          templateCode: 'APT_REMINDER',
          createdAt: { gte: new Date(Date.now() - 24 * 60 * 60_000) },
        },
        select: { payload: true },
      });
      const seen = new Set(
        recentReminders
          .map((n) => (n.payload as { idempotencyKey?: string } | null)?.idempotencyKey)
          .filter(Boolean) as string[],
      );

      let created = 0;
      for (const apt of upcoming) {
        const idempotencyKey = `appointment:${apt.id}:reminder-2h`;
        if (seen.has(idempotencyKey)) continue;

        await prisma.notification.create({
          data: {
            salonId: apt.salonId,
            userId: apt.customer.userId,
            channel: 'in_app',
            templateCode: 'APT_REMINDER',
            status: 'pending',
            payload: {
              idempotencyKey,
              appointmentId: apt.id,
              customerName: apt.customer.name,
              scheduledStart: apt.scheduledStart.toISOString(),
            },
          },
        });
        seen.add(idempotencyKey);
        created += 1;
      }

      if (created > 0) {
        logger.info('cron', `${job}: enqueued ${created} reminders`);
      } else {
        logger.debug('cron', `${job}: nothing to enqueue`);
      }
    } catch (err) {
      logger.error('cron', `${job} failed`, err);
    }
  });

  // Daily 08:00 IST — birthday greetings
  cron.schedule(
    '0 8 * * *',
    async () => {
      const job = 'birthday-greetings';
      try {
        const today = new Date();
        const month = today.getUTCMonth() + 1;
        const day = today.getUTCDate();

        // Postgres extract for DOB month/day
        const customers = await prisma.$queryRaw<
          Array<{ id: string; salon_id: string; name: string; user_id: string | null }>
        >`
          SELECT id, salon_id, name, user_id
          FROM customers
          WHERE deleted_at IS NULL
            AND is_active = true
            AND date_of_birth IS NOT NULL
            AND EXTRACT(MONTH FROM date_of_birth) = ${month}
            AND EXTRACT(DAY FROM date_of_birth) = ${day}
        `;

        for (const customer of customers) {
          await prisma.notification.create({
            data: {
              salonId: customer.salon_id,
              userId: customer.user_id,
              channel: 'in_app',
              templateCode: 'BIRTHDAY',
              status: 'pending',
              payload: {
                customerId: customer.id,
                customerName: customer.name,
              },
            },
          });
          await prisma.activityEvent.create({
            data: {
              salonId: customer.salon_id,
              type: 'customer.birthday',
              title: `Birthday greeting queued for ${customer.name}`,
              meta: { customerId: customer.id },
            },
          });
        }

        logger.info('cron', `${job}: queued ${customers.length} greetings`);
      } catch (err) {
        logger.error('cron', `${job} failed`, err);
      }
    },
    { timezone: 'Asia/Kolkata' },
  );

  // Midnight IST — invalidate all dashboard caches
  cron.schedule(
    '5 0 * * *',
    async () => {
      try {
        const salons = await prisma.salon.findMany({
          where: { status: 'active' },
          select: { id: true },
        });
        for (const salon of salons) {
          await invalidateDashboard(salon.id);
        }
        logger.info('cron', `dashboard-cache-bust: ${salons.length} salons`);
      } catch (err) {
        logger.error('cron', 'dashboard-cache-bust failed', err);
      }
    },
    { timezone: 'Asia/Kolkata' },
  );

  logger.info('cron', 'jobs scheduled (reminders */15m, birthdays 08:00 IST, cache bust 00:05 IST)');
}
