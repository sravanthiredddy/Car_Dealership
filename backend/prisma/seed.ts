import bcrypt from 'bcrypt';
import { prisma } from '../src/repositories/prisma.repository';

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Clean existing records
  await prisma.order.deleteMany();
  await prisma.car.deleteMany();
  await prisma.user.deleteMany();

  // 2. Create Default Admin & Customer Users
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const userPasswordHash = await bcrypt.hash('User@123', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@dealership.com',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john@example.com',
      passwordHash: userPasswordHash,
      role: 'USER',
    },
  });

  console.log(`👤 Users seeded: ${admin.email} (ADMIN), ${customer.email} (USER)`);

  // 3. Create Sample Car Inventory
  const cars = await prisma.car.createMany({
    data: [
      {
        make: 'Tesla',
        model: 'Model S Plaid',
        year: 2023,
        price: 89990,
        mileage: 4500,
        status: 'AVAILABLE',
      },
      {
        make: 'Porsche',
        model: '911 Carrera',
        year: 2022,
        price: 114000,
        mileage: 8200,
        status: 'AVAILABLE',
      },
      {
        make: 'BMW',
        model: 'M4 Competition',
        year: 2023,
        price: 78500,
        mileage: 3100,
        status: 'AVAILABLE',
      },
      {
        make: 'Audi',
        model: 'RS6 Avant',
        year: 2021,
        price: 109000,
        mileage: 14200,
        status: 'AVAILABLE',
      },
      {
        make: 'Mercedes-Benz',
        model: 'AMG GT',
        year: 2022,
        price: 118000,
        mileage: 6000,
        status: 'AVAILABLE',
      },
      {
        make: 'Ford',
        model: 'Mustang Mach 1',
        year: 2021,
        price: 53000,
        mileage: 18500,
        status: 'AVAILABLE',
      },
    ],
  });

  console.log(`🚗 Seeded ${cars.count} vehicles into inventory.`);
  console.log('✅ Database seeding complete.');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });