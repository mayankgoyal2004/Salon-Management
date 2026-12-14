import type { Prisma } from '@prisma/client';
import { prisma } from './prisma';
import { cacheDel } from './redis';

export async function recordActivity(
  salonId: string,
  type: string,
  title: string,
  meta?: Prisma.InputJsonValue,
) {
  await prisma.activityEvent.create({
    data: { salonId, type, title, meta: meta ?? {} },
  });
  await cacheDel(`dashboard:summary:${salonId}:*`);
}

export async function invalidateDashboard(salonId: string) {
  await cacheDel(`dashboard:summary:${salonId}:*`);
}
