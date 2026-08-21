import * as crypto from 'crypto';
import { IOrderRepository } from '../repositories/order.repository';
import { ICarRepository } from '../repositories/car.repository';
import { Order, CreateOrderDTO } from '../models/order.model';

export class OrderService {
  constructor(
    private orderRepository: IOrderRepository,
    private carRepository: ICarRepository
  ) {}

  async createOrder(dto: CreateOrderDTO): Promise<Order> {
    const car = await this.carRepository.findById(dto.carId);
    if (!car) {
      throw new Error('Car not found');
    }

    if (car.status !== 'AVAILABLE') {
      throw new Error(`Cannot reserve car with status: ${car.status}`);
    }

    // Reserve the car
    await this.carRepository.update(car.id, { status: 'RESERVED' });

    const newOrder: Order = {
      id: crypto.randomUUID(),
      userId: dto.userId,
      carId: dto.carId,
      totalPrice: car.price,
      status: 'PENDING',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return this.orderRepository.create(newOrder);
  }

  async completeOrder(orderId: string): Promise<Order> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    if (order.status !== 'PENDING') {
      throw new Error(`Cannot complete an order with status: ${order.status}`);
    }

    await this.carRepository.update(order.carId, { status: 'SOLD' });

    const updated = await this.orderRepository.update(orderId, { status: 'COMPLETED' });
    return updated!;
  }

  async cancelOrder(orderId: string): Promise<Order> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    if (order.status !== 'PENDING') {
      throw new Error(`Cannot cancel an order with status: ${order.status}`);
    }

    // Free the car back to AVAILABLE
    await this.carRepository.update(order.carId, { status: 'AVAILABLE' });

    const updated = await this.orderRepository.update(orderId, { status: 'CANCELLED' });
    return updated!;
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    return this.orderRepository.findByUserId(userId);
  }
}