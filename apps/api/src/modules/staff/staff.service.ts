import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { badRequest, notFound } from '../../lib/errors';
import { pageMeta, skipTake } from '../../lib/pagination';
import { invalidateDashboard } from '../../lib/activity';
import type { z } from 'zod';
import type { createStaffSchema, listStaffQuerySchema, updateStaffSchema } from './staff.schemas';

type ListQuery = z.infer<typeof listStaffQuerySchema>;
type CreateBody = z.infer<typeof createStaffSchema>;
type UpdateBody = z.infer<typeof updateStaffSchema>;

async function assertBranchesBelongToSalon(salonId: string, branchIds: string[]) {
  const count = await prisma.branch.count({
    where: { salonId, id: { in: branchIds }, deletedAt: null },
  });
  if (count !== branchIds.length) {
    throw badRequest('INVALID_BRANCH', 'One or more branches are invalid for this salon');
  }
}

export async function listStaff(salonId: string, query: ListQuery) {
  const where: Prisma.EmployeeWhereInput = {
    salonId,
    deletedAt: null,
    ...(query.status ? { employmentStatus: query.status } : {}),
    ...(query.branchId
      ? { branches: { some: { branchId: query.branchId } } }
      : {}),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: 'insensitive' } },
            { mobile: { contains: query.q } },
            { email: { contains: query.q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const { skip, take } = skipTake(query.page, query.limit);
  const [total, data] = await Promise.all([
    prisma.employee.count({ where }),
    prisma.employee.findMany({
      where,
      orderBy: { name: 'asc' },
      skip,
      take,
      include: {
        branches: { include: { branch: { select: { id: true, name: true } } } },
        services: { include: { service: { select: { id: true, name: true } } } },
      },
    }),
  ]);

  return {
    data: data.map((e) => ({
      ...e,
      commissionPercentage: e.commissionPercentage != null ? Number(e.commissionPercentage) : null,
    })),
    meta: pageMeta(total, query.page, query.limit),
  };
}

export async function getStaff(salonId: string, id: string) {
  const employee = await prisma.employee.findFirst({
    where: { id, salonId, deletedAt: null },
    include: {
      branches: { include: { branch: { select: { id: true, name: true } } } },
      services: { include: { service: { select: { id: true, name: true } } } },
    },
  });
  if (!employee) throw notFound('Staff');
  return {
    ...employee,
    commissionPercentage:
      employee.commissionPercentage != null ? Number(employee.commissionPercentage) : null,
  };
}

export async function createStaff(salonId: string, body: CreateBody) {
  await assertBranchesBelongToSalon(salonId, body.branchIds);

  const employee = await prisma.$transaction(async (tx) => {
    const created = await tx.employee.create({
      data: {
        salonId,
        name: body.name,
        mobile: body.mobile,
        email: body.email || null,
        address: body.address,
        joiningDate: body.joiningDate ? new Date(body.joiningDate) : null,
        designation: body.designation,
        commissionPercentage: body.commissionPercentage,
        employmentStatus: body.employmentStatus,
      },
    });

    await tx.employeeBranch.createMany({
      data: body.branchIds.map((branchId, index) => ({
        employeeId: created.id,
        branchId,
        isPrimary: index === 0,
      })),
    });

    if (body.serviceIds.length) {
      await tx.employeeService.createMany({
        data: body.serviceIds.map((serviceId) => ({
          employeeId: created.id,
          serviceId,
        })),
        skipDuplicates: true,
      });
    }

    return created;
  });

  await invalidateDashboard(salonId);
  return getStaff(salonId, employee.id);
}

export async function updateStaff(salonId: string, id: string, body: UpdateBody) {
  await getStaff(salonId, id);
  if (body.branchIds) await assertBranchesBelongToSalon(salonId, body.branchIds);

  await prisma.$transaction(async (tx) => {
    await tx.employee.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.mobile !== undefined ? { mobile: body.mobile } : {}),
        ...(body.email !== undefined ? { email: body.email || null } : {}),
        ...(body.address !== undefined ? { address: body.address } : {}),
        ...(body.joiningDate !== undefined
          ? { joiningDate: body.joiningDate ? new Date(body.joiningDate) : null }
          : {}),
        ...(body.designation !== undefined ? { designation: body.designation } : {}),
        ...(body.commissionPercentage !== undefined
          ? { commissionPercentage: body.commissionPercentage }
          : {}),
        ...(body.employmentStatus !== undefined
          ? { employmentStatus: body.employmentStatus }
          : {}),
      },
    });

    if (body.branchIds) {
      await tx.employeeBranch.deleteMany({ where: { employeeId: id } });
      await tx.employeeBranch.createMany({
        data: body.branchIds.map((branchId, index) => ({
          employeeId: id,
          branchId,
          isPrimary: index === 0,
        })),
      });
    }

    if (body.serviceIds) {
      await tx.employeeService.deleteMany({ where: { employeeId: id } });
      if (body.serviceIds.length) {
        await tx.employeeService.createMany({
          data: body.serviceIds.map((serviceId) => ({
            employeeId: id,
            serviceId,
          })),
        });
      }
    }
  });

  await invalidateDashboard(salonId);
  return getStaff(salonId, id);
}

export async function deactivateStaff(salonId: string, id: string) {
  await getStaff(salonId, id);
  const employee = await prisma.employee.update({
    where: { id },
    data: { employmentStatus: 'inactive', deletedAt: new Date() },
  });
  await invalidateDashboard(salonId);
  return employee;
}
