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
    const created = await prisma.user.create({ data: user });
    return created as User;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await prisma.user.findUnique({ where: { email } });
    return (user as User) || null;
  }

  async findById(id: string): Promise<User | null> {
    const user = await prisma.user.findUnique({ where: { id } });
    return (user as User) || null;
  }
}

export class PrismaCarRepository implements ICarRepository {
  async create(car: Car): Promise<Car> {
    const created = await prisma.car.create({ data: car });
    return created as Car;
  }

  async findById(id: string): Promise<Car | null> {
    const car = await prisma.car.findUnique({ where: { id } });
    return (car as Car) || null;
  }

  async findAll(filter?: CarFilterDTO): Promise<Car[]> {
    const where: any = {};
    if (filter?.make) where.make = { contains: filter.make };
    if (filter?.model) where.model = { contains: filter.model };
    if (filter?.status) where.status = filter.status;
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

    const cars = await prisma.car.findMany({ where });
    return cars as Car[];
  }

  async update(id: string, updates: Partial<Car>): Promise<Car | null> {
    const updated = await prisma.car.update({
      where: { id },
      data: updates,
    });
    return updated as Car;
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
    const created = await prisma.order.create({ data: order });
    return created as Order;
  }

  async findById(id: string): Promise<Order | null> {
    const order = await prisma.order.findUnique({ where: { id } });
    return (order as Order) || null;
  }

  async findByUserId(userId: string): Promise<Order[]> {
    const orders = await prisma.order.findMany({ where: { userId } });
    return orders as Order[];
  }

  async update(id: string, updates: Partial<Order>): Promise<Order | null> {
    const updated = await prisma.order.update({
      where: { id },
      data: updates,
    });
    return updated as Order;
  }
}