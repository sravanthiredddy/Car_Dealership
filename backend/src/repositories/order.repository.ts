import { Order } from '../models/order.model';

export interface IOrderRepository {
  create(order: Order): Promise<Order>;
  findById(id: string): Promise<Order | null>;
  findByUserId(userId: string): Promise<Order[]>;
  findAll(): Promise<Order[]>; // <-- 1. Added to interface
  update(id: string, updates: Partial<Order>): Promise<Order | null>;
}

export class InMemoryOrderRepository implements IOrderRepository {
  private orders: Order[] = [];

  async create(order: Order): Promise<Order> {
    this.orders.push(order);
    return order;
  }

  async findById(id: string): Promise<Order | null> {
    const order = this.orders.find((o) => o.id === id);
    return order || null;
  }

  async findByUserId(userId: string): Promise<Order[]> {
    return this.orders.filter((o) => o.userId === userId);
  }

  // <-- 2. Added findAll method for Admin
  async findAll(): Promise<Order[]> {
    return [...this.orders];
  }

  async update(id: string, updates: Partial<Order>): Promise<Order | null> {
    const index = this.orders.findIndex((o) => o.id === id);
    if (index === -1) return null;

    this.orders[index] = {
      ...this.orders[index],
      ...updates,
      updatedAt: new Date(),
    };
    return this.orders[index];
  }
}