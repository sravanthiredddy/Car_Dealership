import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import path from 'path';
import { IUserRepository } from './user.repository';
import { ICarRepository } from './car.repository';
import { IOrderRepository } from './order.repository';
import { User } from '../models/user.model';
import { Car, CarFilterDTO } from '../models/car.model';
import { Order } from '../models/order.model';

const dbPath = path.resolve(__dirname, '../../dev.db');
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });

export const prisma = new PrismaClient({ adapter });

export class PrismaUserRepository implements IUserRepository {
  async create(user: User): Promise<User> {
    const created = await prisma.user.create({
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        password: (user as any).password || user.passwordHash,
        role: user.role as any,
      },
    });

    return {
      id: created.id,
      name: created.name,
      email: created.email,
      passwordHash: created.password,
      role: created.role,
      createdAt: created.createdAt,
    } as User;
  }

  async findByEmail(email: any): Promise<User | null> {
    const emailString = typeof email === 'string' ? email : email?.email;

    if (!emailString) return null;

    const found = await prisma.user.findUnique({
      where: { email: emailString },
    });

    if (!found) return null;

    return {
      id: found.id,
      name: found.name,
      email: found.email,
      passwordHash: found.password,
      role: found.role,
      createdAt: found.createdAt,
    } as User;
  }

  async findById(id: string): Promise<User | null> {
    const found = await prisma.user.findUnique({
      where: { id },
    });

    if (!found) return null;

    return {
      id: found.id,
      name: found.name,
      email: found.email,
      passwordHash: found.password,
      role: found.role,
      createdAt: found.createdAt,
    } as User;
  }
}

export class PrismaCarRepository implements ICarRepository {
  async create(car: Car): Promise<Car> {
    const created = await prisma.car.create({
      data: {
        id: car.id,
        make: car.make,
        model: car.model,
        year: car.year,
        price: car.price,
        mileage: car.mileage,
        quantity: (car as any).quantity ?? 1,
        status: car.status as any,
      },
    });
    return created as unknown as Car;
  }

  async findById(id: string): Promise<Car | null> {
    const car = await prisma.car.findUnique({ where: { id } });
    return (car as unknown as Car) || null;
  }

  async findAll(filter?: CarFilterDTO): Promise<Car[]> {
    const where: any = {};
    if (filter?.make) where.make = { contains: filter.make };
    if (filter?.model) where.model = { contains: filter.model };
    if (filter?.status) where.status = filter.status as any;
    if (filter?.minYear || filter?.maxYear) {
      where.year = {};
      if (filter.minYear) where.year.gte = filter.minYear;
      if (filter.maxYear) where.year.lte = filter.maxYear;
    }
    if (filter?.minPrice || filter?.maxPrice) {
      where.price = {};
      if (filter.minPrice) where.price.gte = filter.minPrice;
      if (filter.maxPrice) where.price.lte = filter.maxPrice;
    }

    const cars = await prisma.car.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
    return cars as unknown as Car[];
  }

  async update(id: string, updates: Partial<Car>): Promise<Car | null> {
    const updated = await prisma.car.update({
      where: { id },
      data: updates as any,
    });
    return updated as unknown as Car;
  }

  async delete(id: string): Promise<boolean> {
    try {
      await prisma.car.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }
}

export class PrismaOrderRepository implements IOrderRepository {
  async create(order: Order): Promise<Order> {
    const created = await prisma.order.create({
      data: {
        id: order.id,
        userId: order.userId,
        carId: order.carId,
        totalPrice: order.totalPrice,
        status: order.status as any,
      },
      include: { car: true },
    });
    return created as unknown as Order;
  }

  async findById(id: string): Promise<Order | null> {
    const order = await prisma.order.findUnique({
      where: { id },
      include: { car: true },
    });
    return (order as unknown as Order) || null;
  }

  async findByUserId(userId: string): Promise<Order[]> {
    const orders = await prisma.order.findMany({
      where: { userId },
      include: { car: true },
      orderBy: { createdAt: 'desc' },
    });
    return orders as unknown as Order[];
  }

  async findAll(): Promise<Order[]> {
    const orders = await prisma.order.findMany({
      include: { car: true },
      orderBy: { createdAt: 'desc' },
    });
    return orders as unknown as Order[];
  }

  async update(id: string, updates: Partial<Order>): Promise<Order | null> {
    const updated = await prisma.order.update({
      where: { id },
      data: updates as any,
      include: { car: true },
    });
    return updated as unknown as Order;
  }
}