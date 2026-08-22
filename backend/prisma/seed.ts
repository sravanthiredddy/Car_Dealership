import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import bcrypt from 'bcrypt';
import path from 'path';

const dbPath = path.resolve(__dirname, '../dev.db');
const adapter = new PrismaBetterSqlite3({ url: dbPath });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding database...');

  await prisma.order.deleteMany();
  await prisma.car.deleteMany();
  await prisma.user.deleteMany();

  const hashedAdminPassword = await bcrypt.hash('Admin@123', 10);
  const hashedUserPassword = await bcrypt.hash('User@123', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@dealership.com',
      password: hashedAdminPassword,
      role: 'ADMIN',
    },
  });

  const user = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john@example.com',
      password: hashedUserPassword,
      role: 'USER',
    },
  });

  console.log(`👤 Users seeded: ${admin.email} (ADMIN), ${user.email} (USER)`);

  const cars = [
    { make: 'Tesla', model: 'Model 3', year: 2023, price: 42990, mileage: 5000, quantity: 5, status: 'AVAILABLE' as const },
    { make: 'Porsche', model: '911 Carrera', year: 2022, price: 114000, mileage: 8200, quantity: 3, status: 'AVAILABLE' as const },
    { make: 'BMW', model: 'M4 Competition', year: 2024, price: 86500, mileage: 1200, quantity: 4, status: 'AVAILABLE' as const },
    { make: 'Audi', model: 'RS6 Avant', year: 2023, price: 125000, mileage: 4500, quantity: 2, status: 'AVAILABLE' as const },
    { make: 'Mercedes-Benz', model: 'AMG GT', year: 2021, price: 118000, mileage: 14000, quantity: 5, status: 'AVAILABLE' as const },
    { make: 'Ford', model: 'Mustang Mach 1', year: 2022, price: 58000, mileage: 9000, quantity: 3, status: 'AVAILABLE' as const },
  ];

  for (const car of cars) {
    await prisma.car.create({ data: car });
  }

  console.log(`🚗 Seeded ${cars.length} vehicles into inventory with quantities.`);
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