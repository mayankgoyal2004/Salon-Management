import bcrypt from 'bcryptjs';
import type { PrismaClient } from '@prisma/client';

export type SeedUsersResult = {
  ownerUserId: string;
  ownerName: string;
  ownerEmail: string;
};

const DEMO_PASSWORD = 'Owner@123';
const OWNER_EMAIL = 'salonowner@glamora.com';
const OWNER_NAME = 'Priya Kapoor';
const LEGACY_DEMO_EMAILS = ['mayank@glamora.com', 'rohan@glamora.com'];

export async function seedUsers(prisma: PrismaClient): Promise<SeedUsersResult> {
  console.log('→ Seeding users...');

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  let owner = await prisma.user.findUnique({ where: { email: OWNER_EMAIL } });

  if (!owner) {
    const legacy = await prisma.user.findFirst({
      where: { email: { in: LEGACY_DEMO_EMAILS } },
    });

    if (legacy) {
      owner = await prisma.user.update({
        where: { id: legacy.id },
        data: {
          email: OWNER_EMAIL,
          fullName: OWNER_NAME,
          phone: '+919811122233',
          passwordHash,
          isActive: true,
        },
      });
    } else {
      owner = await prisma.user.create({
        data: {
          email: OWNER_EMAIL,
          phone: '+919811122233',
          fullName: OWNER_NAME,
          passwordHash,
          isActive: true,
        },
      });
    }
  } else {
    owner = await prisma.user.update({
      where: { id: owner.id },
      data: {
        fullName: OWNER_NAME,
        phone: '+919811122233',
        passwordHash,
        isActive: true,
      },
    });
  }

  // Clean leftover demo accounts (if any)
  await prisma.user.deleteMany({
    where: {
      email: { in: LEGACY_DEMO_EMAILS },
      id: { not: owner.id },
    },
  });

  console.log(`  ✓ Owner user ${owner.fullName} (${OWNER_EMAIL} / ${DEMO_PASSWORD})`);
  return {
    ownerUserId: owner.id,
    ownerName: owner.fullName,
    ownerEmail: OWNER_EMAIL,
  };
}

export async function assignOwnerRole(
  prisma: PrismaClient,
  userId: string,
  salonId: string,
) {
  const ownerRole = await prisma.role.findUniqueOrThrow({
    where: { code: 'SALON_OWNER' },
  });

  const existing = await prisma.userRole.findFirst({
    where: { userId, roleId: ownerRole.id, salonId },
  });

  if (!existing) {
    await prisma.userRole.create({
      data: { userId, roleId: ownerRole.id, salonId },
    });
  }

  console.log('  ✓ SALON_OWNER role assigned');
}
