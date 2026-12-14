import bcrypt from 'bcryptjs';
import { prisma } from '../../lib/prisma';
import { signAccessToken } from '../../middleware/auth';
import type { AuthUser } from '../../types/express';

export async function loginWithPassword(emailOrPhone: string, password: string) {
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: emailOrPhone }, { phone: emailOrPhone }],
      isActive: true,
    },
    include: {
      userRoles: {
        include: {
          role: {
            include: {
              rolePermissions: { include: { permission: true } },
            },
          },
          salon: true,
        },
      },
      employees: {
        include: { branches: true },
      },
    },
  });

  if (!user?.passwordHash) {
    return { error: { status: 401, code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } };
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return { error: { status: 401, code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } };
  }

  const ownerBinding = user.userRoles.find((ur) => ur.role.code === 'SALON_OWNER');
  const binding = ownerBinding ?? user.userRoles[0];

  if (!binding?.salonId) {
    return {
      error: {
        status: 403,
        code: 'NO_SALON',
        message: 'User is not linked to a salon',
      },
    };
  }

  const salon = await prisma.salon.findUnique({ where: { id: binding.salonId } });
  if (!salon || salon.status !== 'active') {
    return {
      error: {
        status: 403,
        code: 'SALON_SUSPENDED',
        message: 'Salon account is not active',
      },
    };
  }

  const branchIds =
    user.employees.flatMap((e) => e.branches.map((b) => b.branchId)) ??
    (
      await prisma.branch.findMany({
        where: { salonId: salon.id, isActive: true },
        select: { id: true },
      })
    ).map((b) => b.id);

  // Owner: all salon branches (Phase 1 still returns them for future use)
  const ownerBranches = await prisma.branch.findMany({
    where: { salonId: salon.id, isActive: true, deletedAt: null },
    select: { id: true },
  });

  const permissions = binding.role.rolePermissions.map((rp) => rp.permission.code);

  const authUser: AuthUser = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: binding.role.code,
    salonId: salon.id,
    branchIds: binding.role.code === 'SALON_OWNER' ? ownerBranches.map((b) => b.id) : branchIds,
    permissions,
  };

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  const accessToken = signAccessToken(authUser);

  return {
    data: {
      accessToken,
      user: {
        id: authUser.id,
        email: authUser.email,
        fullName: authUser.fullName,
        role: authUser.role,
        salonId: authUser.salonId,
        salonName: salon.name,
        salonSlug: salon.slug,
        permissions: authUser.permissions,
      },
    },
  };
}

export async function getMe(userId: string, salonId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const salon = await prisma.salon.findUnique({ where: { id: salonId } });
  if (!user || !salon) return null;
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    salonId: salon.id,
    salonName: salon.name,
    salonSlug: salon.slug,
  };
}
