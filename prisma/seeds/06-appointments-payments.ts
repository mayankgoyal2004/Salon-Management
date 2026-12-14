import type { PrismaClient, AppointmentStatus, AppointmentSource, PaymentMethod } from '@prisma/client';

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function addDays(d: Date, days: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
}

function atTime(base: Date, hours: number, minutes: number) {
  const x = new Date(base);
  x.setHours(hours, minutes, 0, 0);
  return x;
}

export async function seedAppointmentsAndPayments(
  prisma: PrismaClient,
  salonId: string,
  branchId: string,
  ownerUserId: string,
  serviceIds: string[],
  employeeIds: string[],
  customerIds: string[],
) {
  console.log('→ Seeding appointments, invoices & payments...');

  // Clear demo transactional data for idempotent reseed of dashboards
  await prisma.payment.deleteMany({ where: { salonId } });
  await prisma.invoiceItem.deleteMany({
    where: { invoice: { salonId } },
  });
  await prisma.invoice.deleteMany({ where: { salonId } });
  await prisma.appointmentService.deleteMany({
    where: { appointment: { salonId } },
  });
  await prisma.appointment.deleteMany({ where: { salonId } });
  await prisma.activityEvent.deleteMany({ where: { salonId } });

  const services = await prisma.service.findMany({
    where: { id: { in: serviceIds } },
  });
  const today = startOfDay(new Date());

  const upcomingSpecs: Array<{
    customerIndex: number;
    serviceNames: string[];
    employeeIndex: number;
    hour: number;
    minute: number;
    status: AppointmentStatus;
    source: AppointmentSource;
  }> = [
    { customerIndex: 0, serviceNames: ['Hair Spa', 'Hair Cut'], employeeIndex: 0, hour: 10, minute: 30, status: 'confirmed', source: 'online' },
    { customerIndex: 1, serviceNames: ['Facial'], employeeIndex: 2, hour: 11, minute: 0, status: 'confirmed', source: 'desk' },
    { customerIndex: 2, serviceNames: ['Hair Coloring'], employeeIndex: 9, hour: 12, minute: 0, status: 'pending', source: 'online' },
    { customerIndex: 3, serviceNames: ['Hair Cut'], employeeIndex: 1, hour: 13, minute: 30, status: 'confirmed', source: 'walkin' },
    { customerIndex: 4, serviceNames: ['Party Makeup'], employeeIndex: 3, hour: 15, minute: 0, status: 'confirmed', source: 'desk' },
    { customerIndex: 5, serviceNames: ['Manicure'], employeeIndex: 5, hour: 16, minute: 0, status: 'checked_in', source: 'desk' },
    { customerIndex: 6, serviceNames: ['Hair Cut'], employeeIndex: 6, hour: 17, minute: 0, status: 'confirmed', source: 'online' },
    { customerIndex: 7, serviceNames: ['Facial', 'Manicure'], employeeIndex: 7, hour: 18, minute: 0, status: 'pending', source: 'desk' },
  ];

  let invoiceCounter = 1001;

  // Today's upcoming appointments
  for (const spec of upcomingSpecs) {
    const selected = services.filter((s) => spec.serviceNames.includes(s.name));
    if (!selected.length) continue;

    const duration = selected.reduce((sum, s) => sum + s.durationMinutes, 0);
    const start = atTime(today, spec.hour, spec.minute);
    const end = new Date(start.getTime() + duration * 60_000);
    const customerId = customerIds[spec.customerIndex % customerIds.length];
    const employeeId = employeeIds[spec.employeeIndex % employeeIds.length];

    const appointment = await prisma.appointment.create({
      data: {
        salonId,
        branchId,
        customerId,
        status: spec.status,
        scheduledStart: start,
        scheduledEnd: end,
        source: spec.source,
        createdBy: ownerUserId,
        services: {
          create: selected.map((svc, idx) => ({
            serviceId: svc.id,
            employeeId,
            priceSnapshot: svc.price,
            durationMinutes: svc.durationMinutes,
            sortOrder: idx,
            startAt: new Date(start.getTime() + idx * 30 * 60_000),
            endAt: new Date(start.getTime() + (idx + 1) * 30 * 60_000),
          })),
        },
      },
    });

    await prisma.activityEvent.create({
      data: {
        salonId,
        type: 'booking.created',
        title: `New booking received from ${(await prisma.customer.findUnique({ where: { id: customerId } }))?.name ?? 'Customer'}`,
        meta: { appointmentId: appointment.id },
      },
    });
  }

  // Last 7 days completed appointments + payments for charts / KPIs
  const dayRevenue = [8200, 9100, 7800, 10500, 9800, 11200, 12500];
  const methods: PaymentMethod[] = ['upi', 'cash', 'credit_card', 'online', 'debit_card'];

  for (let dayOffset = 6; dayOffset >= 0; dayOffset--) {
    const day = addDays(today, -dayOffset);
    const targetRevenue = dayRevenue[6 - dayOffset];
    let accumulated = 0;
    let slot = 0;

    while (accumulated < targetRevenue) {
      const service = services[slot % services.length];
      const customerId = customerIds[slot % customerIds.length];
      const employeeId = employeeIds[slot % employeeIds.length];
      const start = atTime(day, 10 + (slot % 8), (slot * 15) % 60);
      const end = new Date(start.getTime() + service.durationMinutes * 60_000);
      const price = Number(service.price);
      const tax = Math.round(price * 0.18 * 100) / 100;
      const total = Math.round((price + tax) * 100) / 100;

      const appointment = await prisma.appointment.create({
        data: {
          salonId,
          branchId,
          customerId,
          status: 'completed',
          scheduledStart: start,
          scheduledEnd: end,
          completedAt: end,
          source: slot % 3 === 0 ? 'walkin' : 'desk',
          createdBy: ownerUserId,
          services: {
            create: [
              {
                serviceId: service.id,
                employeeId,
                priceSnapshot: service.price,
                durationMinutes: service.durationMinutes,
                sortOrder: 0,
                startAt: start,
                endAt: end,
              },
            ],
          },
        },
      });

      const invoice = await prisma.invoice.create({
        data: {
          salonId,
          branchId,
          customerId,
          appointmentId: appointment.id,
          invoiceNumber: `INV-${invoiceCounter++}`,
          status: 'paid',
          subtotal: price,
          discountTotal: 0,
          taxTotal: tax,
          grandTotal: total,
          currency: 'INR',
          issuedAt: end,
          createdBy: ownerUserId,
          items: {
            create: [
              {
                itemType: 'service',
                refId: service.id,
                description: service.name,
                qty: 1,
                unitPrice: price,
                taxAmount: tax,
                discountAmount: 0,
                lineTotal: total,
              },
            ],
          },
        },
      });

      await prisma.payment.create({
        data: {
          salonId,
          branchId,
          invoiceId: invoice.id,
          amount: total,
          method: methods[slot % methods.length],
          paidAt: end,
          receivedBy: ownerUserId,
        },
      });

      accumulated += total;
      slot += 1;
    }
  }

  // A few cancellations for performance widget
  for (let i = 0; i < 5; i++) {
    const day = addDays(today, -(i + 1));
    const service = services[i % services.length];
    const start = atTime(day, 19, 0);
    await prisma.appointment.create({
      data: {
        salonId,
        branchId,
        customerId: customerIds[i % customerIds.length],
        status: 'cancelled',
        scheduledStart: start,
        scheduledEnd: new Date(start.getTime() + service.durationMinutes * 60_000),
        cancelledAt: start,
        cancellationReason: 'Customer requested',
        source: 'online',
        createdBy: ownerUserId,
        services: {
          create: [
            {
              serviceId: service.id,
              employeeId: employeeIds[i % employeeIds.length],
              priceSnapshot: service.price,
              durationMinutes: service.durationMinutes,
              sortOrder: 0,
            },
          ],
        },
      },
    });
  }

  // Recent activity extras
  await prisma.activityEvent.createMany({
    data: [
      {
        salonId,
        type: 'payment.received',
        title: 'Payment received: ₹1,499',
        meta: { amount: 1499 },
        createdAt: new Date(Date.now() - 15 * 60_000),
      },
      {
        salonId,
        type: 'customer.registered',
        title: 'New customer registered: Rohan Mehta',
        meta: {},
        createdAt: new Date(Date.now() - 45 * 60_000),
      },
      {
        salonId,
        type: 'payment.received',
        title: 'Payment received: ₹999',
        meta: { amount: 999 },
        createdAt: new Date(Date.now() - 90 * 60_000),
      },
    ],
  });

  const appointmentCount = await prisma.appointment.count({ where: { salonId } });
  const paymentSum = await prisma.payment.aggregate({
    where: { salonId },
    _sum: { amount: true },
  });

  console.log(
    `  ✓ ${appointmentCount} appointments, payments total ₹${Number(paymentSum._sum.amount ?? 0).toFixed(2)}`,
  );
}
