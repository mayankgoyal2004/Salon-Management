import { PrismaClient } from '@prisma/client';
import { seedRoles } from './01-roles';
import { seedSalon } from './02-salon';
import { seedUsers, assignOwnerRole } from './03-users';
import { seedServices } from './04-services';
import { seedStaffAndCustomers } from './05-staff-customers';
import { seedAppointmentsAndPayments } from './06-appointments-payments';

const prisma = new PrismaClient();

async function main() {
  console.log('\n🌱 Glamora Phase-1 seed starting...\n');

  await seedRoles(prisma);
  const users = await seedUsers(prisma);
  const salon = await seedSalon(prisma, users.ownerUserId);
  await assignOwnerRole(prisma, users.ownerUserId, salon.salonId);
  const services = await seedServices(prisma, salon.salonId);
  const people = await seedStaffAndCustomers(
    prisma,
    salon.salonId,
    salon.branchId,
    services.serviceIds,
  );
  await seedAppointmentsAndPayments(
    prisma,
    salon.salonId,
    salon.branchId,
    users.ownerUserId,
    services.serviceIds,
    people.employeeIds,
    people.customerIds,
  );

  console.log('\n✅ Seed complete');
  console.log('────────────────────────────────────');
  console.log(' Login: salonowner@glamora.com');
  console.log(' Pass:  Owner@123');
  console.log(' Salon: Glamora (slug: glamora)');
  console.log('────────────────────────────────────\n');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
