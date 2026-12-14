import type { PrismaClient } from '@prisma/client';

const CATEGORIES = [
  { name: 'Hair', sortOrder: 1 },
  { name: 'Skin Care', sortOrder: 2 },
  { name: 'Facial', sortOrder: 3 },
  { name: 'Makeup', sortOrder: 4 },
  { name: 'Nail', sortOrder: 5 },
  { name: 'Grooming', sortOrder: 6 },
] as const;

const SERVICES: Array<{
  category: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  imageUrl: string;
}> = [
  {
    category: 'Hair',
    name: 'Hair Cut',
    description: 'Precision cut styled for your face shape',
    durationMinutes: 45,
    price: 499,
    imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=300&fit=crop',
  },
  {
    category: 'Facial',
    name: 'Facial',
    description: 'Deep cleansing facial for glowing skin',
    durationMinutes: 60,
    price: 999,
    imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&h=300&fit=crop',
  },
  {
    category: 'Hair',
    name: 'Hair Coloring',
    description: 'Professional colour with premium products',
    durationMinutes: 120,
    price: 1499,
    imageUrl: 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=400&h=300&fit=crop',
  },
  {
    category: 'Hair',
    name: 'Hair Spa',
    description: 'Nourishing spa treatment for damaged hair',
    durationMinutes: 75,
    price: 1299,
    imageUrl: 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=400&h=300&fit=crop',
  },
  {
    category: 'Makeup',
    name: 'Party Makeup',
    description: 'Glam look for evenings and events',
    durationMinutes: 90,
    price: 2499,
    imageUrl: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=400&h=300&fit=crop',
  },
  {
    category: 'Nail',
    name: 'Manicure',
    description: 'Classic manicure with polish',
    durationMinutes: 40,
    price: 599,
    imageUrl: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400&h=300&fit=crop',
  },
];

export async function seedServices(prisma: PrismaClient, salonId: string) {
  console.log('→ Seeding service categories & services...');

  const categoryMap = new Map<string, string>();

  for (const cat of CATEGORIES) {
    const row = await prisma.serviceCategory.upsert({
      where: { salonId_name: { salonId, name: cat.name } },
      update: { sortOrder: cat.sortOrder, isActive: true },
      create: {
        salonId,
        name: cat.name,
        sortOrder: cat.sortOrder,
        isActive: true,
      },
    });
    categoryMap.set(cat.name, row.id);
  }

  const serviceIds: string[] = [];

  for (const svc of SERVICES) {
    const existing = await prisma.service.findFirst({
      where: { salonId, name: svc.name, deletedAt: null },
    });

    const data = {
      salonId,
      categoryId: categoryMap.get(svc.category)!,
      name: svc.name,
      description: svc.description,
      durationMinutes: svc.durationMinutes,
      price: svc.price,
      imageUrl: svc.imageUrl,
      isActive: true,
    };

    const row = existing
      ? await prisma.service.update({ where: { id: existing.id }, data })
      : await prisma.service.create({ data });

    serviceIds.push(row.id);
  }

  console.log(`  ✓ ${CATEGORIES.length} categories, ${SERVICES.length} services`);
  return { serviceIds };
}
