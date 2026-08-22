import { IOrderRepository } from '../repositories/order.repository';
import { ICarRepository } from '../repositories/car.repository';
import { Order, CreateOrderDTO } from '../models/order.model';
import { randomUUID } from 'crypto';

export class OrderService {
  constructor(
    private orderRepository: IOrderRepository,
    private carRepository: ICarRepository
  ) {}

  async createOrder(dto: CreateOrderDTO): Promise<Order> {
    const car = await this.carRepository.findById(dto.carId);
    if (!car) {
      throw new Error('Vehicle not found');
    }

    const availableStock = car.quantity !== undefined ? car.quantity : 1;
    if (car.status !== 'AVAILABLE' || availableStock <= 0) {
      throw new Error('Vehicle is not available for reservation');
    }

    const order: Order = {
      id: randomUUID(),
      userId: dto.userId,
      carId: dto.carId,
      totalPrice: car.price,
      status: 'CONFIRMED',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const createdOrder = await this.orderRepository.create(order);

    // Decrement stock & update status
    const remainingQty = availableStock - 1;
    await this.carRepository.update(car.id, {
      quantity: remainingQty,
      status: remainingQty > 0 ? 'AVAILABLE' : 'SOLD',
    });

    return createdOrder;
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    return this.orderRepository.findByUserId(userId);
  }

  async cancelOrder(orderId: string, userId?: string): Promise<Order> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    if (userId && order.userId !== userId) {
      throw new Error('Unauthorized to cancel this order');
    }

    if (order.status === 'CANCELLED') {
      throw new Error('Order is already cancelled');
    }

    const updatedOrder = await this.orderRepository.update(orderId, {
      status: 'CANCELLED',
      updatedAt: new Date(),
    });

    // Restore vehicle stock
    const car = await this.carRepository.findById(order.carId);
    if (car) {
      const restoredQty = (car.quantity ?? 0) + 1;
      await this.carRepository.update(car.id, {
        quantity: restoredQty,
        status: 'AVAILABLE',
      });
    }

    return updatedOrder!;
  }
}