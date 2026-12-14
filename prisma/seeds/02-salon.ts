import type { PrismaClient } from '@prisma/client';

export type SeedSalonResult = {
  salonId: string;
  branchId: string;
  ownerUserId: string;
};

/**
 * Creates salon + default branch.
 * Branch UI is deferred, but every salon gets a default branch for schema consistency.
 */
export async function seedSalon(
  prisma: PrismaClient,
  ownerUserId: string,
): Promise<SeedSalonResult> {
  console.log('→ Seeding salon & default branch...');

  const salon = await prisma.salon.upsert({
    where: { slug: 'glamora' },
    update: {
      name: 'Glamora Salon',
      status: 'active',
      ownerUserId,
    },
    create: {
      name: 'Glamora Salon',
      slug: 'glamora',
      status: 'active',
      ownerUserId,
    },
  });

  await prisma.salonSettings.upsert({
    where: { salonId: salon.id },
    update: {},
    create: {
      salonId: salon.id,
      currency: 'INR',
      taxConfig: { gstPercent: 18, inclusive: false },
      appointmentConfig: { slotMinutes: 30, bufferMinutes: 5 },
      notificationConfig: { email: true, sms: false, whatsapp: false, inApp: true },
    },
  });

  let branch = await prisma.branch.findFirst({
    where: { salonId: salon.id, name: 'Main Branch' },
  });

  if (!branch) {
    branch = await prisma.branch.create({
      data: {
        salonId: salon.id,
        name: 'Main Branch',
        address: '12 MG Road, Connaught Place, New Delhi',
        phone: '+919876543210',
        timezone: 'Asia/Kolkata',
        openingHours: {
          mon: { open: '10:00', close: '20:00' },
          tue: { open: '10:00', close: '20:00' },
          wed: { open: '10:00', close: '20:00' },
          thu: { open: '10:00', close: '20:00' },
          fri: { open: '10:00', close: '20:00' },
          sat: { open: '10:00', close: '21:00' },
          sun: { open: '11:00', close: '19:00' },
        },
        isActive: true,
      },
    });
  }

  console.log(`  ✓ Salon "${salon.name}" + default branch "${branch.name}"`);
  return { salonId: salon.id, branchId: branch.id, ownerUserId };
}
