import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { conflict, notFound } from '../../lib/errors';
import { pageMeta, skipTake } from '../../lib/pagination';
import { invalidateDashboard } from '../../lib/activity';
import type { z } from 'zod';
import type {
  createCategorySchema,
  createServiceSchema,
  listServicesQuerySchema,
  updateCategorySchema,
  updateServiceSchema,
} from './services.schemas';

type ListQuery = z.infer<typeof listServicesQuerySchema>;
type CreateService = z.infer<typeof createServiceSchema>;
type UpdateService = z.infer<typeof updateServiceSchema>;
type CreateCategory = z.infer<typeof createCategorySchema>;
type UpdateCategory = z.infer<typeof updateCategorySchema>;

export async function listCategories(salonId: string) {
  return prisma.serviceCategory.findMany({
    where: { salonId, deletedAt: null },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { services: true } } },
  });
}

export async function createCategory(salonId: string, body: CreateCategory) {
  try {
    return await prisma.serviceCategory.create({
      data: { salonId, name: body.name, sortOrder: body.sortOrder },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw conflict('DUPLICATE_CATEGORY', 'Category name already exists');
    }
    throw err;
  }
}

export async function updateCategory(salonId: string, id: string, body: UpdateCategory) {
  const existing = await prisma.serviceCategory.findFirst({
    where: { id, salonId, deletedAt: null },
  });
  if (!existing) throw notFound('Category');
  return prisma.serviceCategory.update({
    where: { id },
    data: {
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.sortOrder !== undefined ? { sortOrder: body.sortOrder } : {}),
    },
  });
}

export async function deleteCategory(salonId: string, id: string) {
  const existing = await prisma.serviceCategory.findFirst({
    where: { id, salonId, deletedAt: null },
  });
  if (!existing) throw notFound('Category');
  return prisma.serviceCategory.update({
    where: { id },
    data: { deletedAt: new Date(), isActive: false },
  });
}

export async function listServices(salonId: string, query: ListQuery) {
  const where: Prisma.ServiceWhereInput = {
    salonId,
    deletedAt: null,
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    ...(query.isActive === undefined ? {} : { isActive: query.isActive }),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: 'insensitive' } },
            { description: { contains: query.q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const { skip, take } = skipTake(query.page, query.limit);
  const [total, data] = await Promise.all([
    prisma.service.count({ where }),
    prisma.service.findMany({
      where,
      orderBy: { name: 'asc' },
      skip,
      take,
      include: { category: { select: { id: true, name: true } } },
    }),
  ]);

  return {
    data: data.map((s) => ({ ...s, price: Number(s.price) })),
    meta: pageMeta(total, query.page, query.limit),
  };
}

export async function getService(salonId: string, id: string) {
  const service = await prisma.service.findFirst({
    where: { id, salonId, deletedAt: null },
    include: {
      category: true,
      employees: { include: { employee: { select: { id: true, name: true } } } },
    },
  });
  if (!service) throw notFound('Service');
  return { ...service, price: Number(service.price) };
}

export async function createService(salonId: string, body: CreateService) {
  const service = await prisma.service.create({
    data: {
      salonId,
      categoryId: body.categoryId ?? null,
      name: body.name,
      description: body.description,
      imageUrl: body.imageUrl || null,
      durationMinutes: body.durationMinutes,
      price: body.price,
      isActive: body.isActive ?? true,
    },
  });
  await invalidateDashboard(salonId);
  return { ...service, price: Number(service.price) };
}

export async function updateService(salonId: string, id: string, body: UpdateService) {
  await getService(salonId, id);
  const service = await prisma.service.update({
    where: { id },
    data: {
      ...(body.categoryId !== undefined ? { categoryId: body.categoryId } : {}),
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.description !== undefined ? { description: body.description } : {}),
      ...(body.imageUrl !== undefined ? { imageUrl: body.imageUrl || null } : {}),
      ...(body.durationMinutes !== undefined ? { durationMinutes: body.durationMinutes } : {}),
      ...(body.price !== undefined ? { price: body.price } : {}),
      ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
    },
  });
  await invalidateDashboard(salonId);
  return { ...service, price: Number(service.price) };
}

export async function deactivateService(salonId: string, id: string) {
  await getService(salonId, id);
  const service = await prisma.service.update({
    where: { id },
    data: { isActive: false, deletedAt: new Date() },
  });
  await invalidateDashboard(salonId);
  return { ...service, price: Number(service.price) };
}
