import type { PrismaClient } from '@prisma/client';

const STAFF = [
  { name: 'Aisha Khan', mobile: '+919900011001', email: 'aisha@glamora.com', designation: 'Senior Stylist', commissionPercentage: 15 },
  { name: 'Rahul Verma', mobile: '+919900011002', email: 'rahul@glamora.com', designation: 'Hair Specialist', commissionPercentage: 12 },
  { name: 'Priya Nair', mobile: '+919900011003', email: 'priya@glamora.com', designation: 'Skin Expert', commissionPercentage: 14 },
  { name: 'Ananya Das', mobile: '+919900011004', email: 'ananya@glamora.com', designation: 'Makeup Artist', commissionPercentage: 18 },
  { name: 'Vikram Singh', mobile: '+919900011005', email: 'vikram@glamora.com', designation: 'Barber', commissionPercentage: 10 },
  { name: 'Sneha Patel', mobile: '+919900011006', email: 'sneha@glamora.com', designation: 'Nail Artist', commissionPercentage: 12 },
  { name: 'Karan Mehta', mobile: '+919900011007', email: 'karan@glamora.com', designation: 'Stylist', commissionPercentage: 11 },
  { name: 'Meera Iyer', mobile: '+919900011008', email: 'meera@glamora.com', designation: 'Facial Specialist', commissionPercentage: 13 },
  { name: 'Arjun Rao', mobile: '+919900011009', email: 'arjun@glamora.com', designation: 'Stylist', commissionPercentage: 11 },
  { name: 'Diya Kapoor', mobile: '+919900011010', email: 'diya@glamora.com', designation: 'Colorist', commissionPercentage: 16 },
  { name: 'Rohan Gupta', mobile: '+919900011011', email: 'rohan.staff@glamora.com', designation: 'Junior Stylist', commissionPercentage: 8 },
  { name: 'Ishita Bose', mobile: '+919900011012', email: 'ishita@glamora.com', designation: 'Spa Therapist', commissionPercentage: 12 },
] as const;

const CUSTOMERS = [
  { name: 'Neha Sharma', mobile: '+919811100001', email: 'neha@example.com' },
  { name: 'Rohan Mehta', mobile: '+919811100002', email: 'rohan@example.com' },
  { name: 'Kavya Reddy', mobile: '+919811100003', email: 'kavya@example.com' },
  { name: 'Aman Joshi', mobile: '+919811100004', email: 'aman@example.com' },
  { name: 'Simran Kaur', mobile: '+919811100005', email: 'simran@example.com' },
  { name: 'Aditya Malhotra', mobile: '+919811100006', email: 'aditya@example.com' },
  { name: 'Pooja Shah', mobile: '+919811100007', email: 'pooja@example.com' },
  { name: 'Nikhil Jain', mobile: '+919811100008', email: 'nikhil@example.com' },
] as const;

export async function seedStaffAndCustomers(
  prisma: PrismaClient,
  salonId: string,
  branchId: string,
  serviceIds: string[],
) {
  console.log('→ Seeding staff & customers...');

  const employeeIds: string[] = [];

  for (const member of STAFF) {
    let employee = await prisma.employee.findFirst({
      where: { salonId, mobile: member.mobile },
    });

    if (employee) {
      employee = await prisma.employee.update({
        where: { id: employee.id },
        data: {
          name: member.name,
          email: member.email,
          designation: member.designation,
          commissionPercentage: member.commissionPercentage,
          employmentStatus: 'active',
        },
      });
    } else {
      employee = await prisma.employee.create({
        data: {
          salonId,
          name: member.name,
          mobile: member.mobile,
          email: member.email,
          designation: member.designation,
          joiningDate: new Date('2024-01-15'),
          commissionPercentage: member.commissionPercentage,
          employmentStatus: 'active',
        },
      });
    }

    await prisma.employeeBranch.upsert({
      where: {
        employeeId_branchId: {
          employeeId: employee.id,
          branchId,
        },
      },
      update: { isPrimary: true },
      create: {
        employeeId: employee.id,
        branchId,
        isPrimary: true,
      },
    });

    // Map first few services to each stylist for booking eligibility
    for (const serviceId of serviceIds.slice(0, 4)) {
      await prisma.employeeService.upsert({
        where: {
          employeeId_serviceId: {
            employeeId: employee.id,
            serviceId,
          },
        },
        update: {},
        create: { employeeId: employee.id, serviceId },
      });
    }

    employeeIds.push(employee.id);
  }

  const customerIds: string[] = [];

  for (const customer of CUSTOMERS) {
    const row = await prisma.customer.upsert({
      where: {
        salonId_mobile: { salonId, mobile: customer.mobile },
      },
      update: {
        name: customer.name,
        email: customer.email,
        isActive: true,
      },
      create: {
        salonId,
        name: customer.name,
        mobile: customer.mobile,
        email: customer.email,
        isActive: true,
      },
    });
    customerIds.push(row.id);
  }

  // Pad customer count toward dashboard demo volume (inactive placeholders)
  const existingCount = await prisma.customer.count({ where: { salonId } });
  const targetExtra = Math.max(0, 40 - existingCount);
  for (let i = 0; i < targetExtra; i++) {
    const mobile = `+9198200${String(10000 + i).padStart(5, '0')}`;
    await prisma.customer.upsert({
      where: { salonId_mobile: { salonId, mobile } },
      update: {},
      create: {
        salonId,
        name: `Guest Customer ${i + 1}`,
        mobile,
        isActive: true,
      },
    });
  }

  console.log(`  ✓ ${employeeIds.length} staff, customers seeded`);
  return { employeeIds, customerIds };
}
