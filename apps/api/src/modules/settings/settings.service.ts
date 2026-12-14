import type { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { notFound } from '../../lib/errors';
import { invalidateDashboard } from '../../lib/activity';
import type { z } from 'zod';
import type { updateSalonProfileSchema, updateSettingsSchema } from './settings.schemas';

type ProfileBody = z.infer<typeof updateSalonProfileSchema>;
type SettingsBody = z.infer<typeof updateSettingsSchema>;

function asJson(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

export async function getSalonProfile(salonId: string) {
  const salon = await prisma.salon.findUnique({
    where: { id: salonId },
    include: {
      settings: true,
      branches: {
        where: { deletedAt: null },
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          name: true,
          address: true,
          phone: true,
          timezone: true,
          isActive: true,
        },
      },
    },
  });
  if (!salon) throw notFound('Salon');
  return salon;
}

export async function updateSalonProfile(salonId: string, body: ProfileBody) {
  const salon = await prisma.salon.update({
    where: { id: salonId },
    data: {
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.slug !== undefined ? { slug: body.slug } : {}),
    },
  });
  await invalidateDashboard(salonId);
  return salon;
}

export async function getSettings(salonId: string) {
  const settings = await prisma.salonSettings.findUnique({ where: { salonId } });
  if (!settings) throw notFound('Settings');
  return settings;
}

export async function updateSettings(salonId: string, body: SettingsBody) {
  const settings = await prisma.salonSettings.upsert({
    where: { salonId },
    update: {
      ...(body.logoUrl !== undefined ? { logoUrl: body.logoUrl } : {}),
      ...(body.currency !== undefined ? { currency: body.currency } : {}),
      ...(body.taxConfig !== undefined ? { taxConfig: asJson(body.taxConfig) } : {}),
      ...(body.invoiceConfig !== undefined ? { invoiceConfig: asJson(body.invoiceConfig) } : {}),
      ...(body.appointmentConfig !== undefined
        ? { appointmentConfig: asJson(body.appointmentConfig) }
        : {}),
      ...(body.cancellationPolicy !== undefined
        ? { cancellationPolicy: asJson(body.cancellationPolicy) }
        : {}),
      ...(body.paymentConfig !== undefined ? { paymentConfig: asJson(body.paymentConfig) } : {}),
      ...(body.notificationConfig !== undefined
        ? { notificationConfig: asJson(body.notificationConfig) }
        : {}),
    },
    create: {
      salonId,
      logoUrl: body.logoUrl ?? null,
      currency: body.currency ?? 'INR',
      taxConfig: asJson(body.taxConfig ?? { gstPercent: 18, inclusive: false }),
      invoiceConfig: asJson(body.invoiceConfig ?? {}),
      appointmentConfig: asJson(
        body.appointmentConfig ?? { slotMinutes: 30, bufferMinutes: 5 },
      ),
      cancellationPolicy: asJson(body.cancellationPolicy ?? {}),
      paymentConfig: asJson(body.paymentConfig ?? {}),
      notificationConfig: asJson(
        body.notificationConfig ?? {
          email: true,
          sms: false,
          whatsapp: false,
          inApp: true,
        },
      ),
    },
  });
  await invalidateDashboard(salonId);
  return settings;
}
