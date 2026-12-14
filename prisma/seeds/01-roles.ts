import type { PrismaClient } from '@prisma/client';

const ROLES = [
  { code: 'SUPER_ADMIN', name: 'Super Admin', scope: 'platform' },
  { code: 'SALON_OWNER', name: 'Salon Owner', scope: 'salon' },
  { code: 'SALON_MANAGER', name: 'Salon Manager', scope: 'branch' },
  { code: 'RECEPTIONIST', name: 'Receptionist', scope: 'branch' },
  { code: 'STAFF', name: 'Staff / Stylist', scope: 'personal' },
  { code: 'CUSTOMER', name: 'Customer', scope: 'customer' },
] as const;

const PERMISSIONS = [
  { code: 'dashboard.read', module: 'dashboard' },
  { code: 'appointment.create', module: 'appointments' },
  { code: 'appointment.read', module: 'appointments' },
  { code: 'appointment.update', module: 'appointments' },
  { code: 'appointment.cancel', module: 'appointments' },
  { code: 'customer.create', module: 'customers' },
  { code: 'customer.read', module: 'customers' },
  { code: 'customer.update', module: 'customers' },
  { code: 'service.manage', module: 'services' },
  { code: 'service.read', module: 'services' },
  { code: 'employee.manage', module: 'staff' },
  { code: 'employee.read', module: 'staff' },
  { code: 'invoice.create', module: 'pos' },
  { code: 'invoice.read', module: 'pos' },
  { code: 'payment.create', module: 'payments' },
  { code: 'payment.read', module: 'payments' },
  { code: 'report.read', module: 'reports' },
  { code: 'report.export', module: 'reports' },
  { code: 'settings.manage', module: 'settings' },
  { code: 'branch.manage', module: 'branches' },
  { code: 'branch.read', module: 'branches' },
] as const;

/** Owner gets full salon permissions for Phase 1 */
const OWNER_PERMISSION_CODES = PERMISSIONS.map((p) => p.code);

export async function seedRoles(prisma: PrismaClient) {
  console.log('→ Seeding roles & permissions...');

  for (const role of ROLES) {
    await prisma.role.upsert({
      where: { code: role.code },
      update: { name: role.name, scope: role.scope },
      create: role,
    });
  }

  for (const perm of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { code: perm.code },
      update: { module: perm.module },
      create: perm,
    });
  }

  const ownerRole = await prisma.role.findUniqueOrThrow({
    where: { code: 'SALON_OWNER' },
  });

  const permissions = await prisma.permission.findMany({
    where: { code: { in: OWNER_PERMISSION_CODES } },
  });

  for (const permission of permissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: ownerRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: ownerRole.id,
        permissionId: permission.id,
      },
    });
  }

  console.log(`  ✓ ${ROLES.length} roles, ${PERMISSIONS.length} permissions`);
  return { roles: ROLES.map((r) => r.code) };
}
