import { IOrderRepository } from '../repositories/order.repository';
import { ICarRepository } from '../repositories/car.repository';
import { IUserRepository } from '../repositories/user.repository';
import { Order, CreateOrderDTO } from '../models/order.model';
import { randomUUID } from 'crypto';

export class OrderService {
  constructor(
    private orderRepository: IOrderRepository,
    private carRepository: ICarRepository,
    private userRepository?: IUserRepository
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

    // Decrement stock
    const remainingQty = availableStock - 1;
    await this.carRepository.update(car.id, {
      quantity: remainingQty,
      status: remainingQty > 0 ? 'AVAILABLE' : 'SOLD',
    });

    return createdOrder;
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    const orders = await this.orderRepository.findByUserId(userId);
    return Promise.all(
      orders.map(async (order) => {
        const car = await this.carRepository.findById(order.carId);
        return {
          ...order,
          car: car || undefined,
        };
      })
    );
  }

  async getAllOrders(): Promise<any[]> {
    const orders = await this.orderRepository.findAll();
    return Promise.all(
      orders.map(async (order) => {
        const car = await this.carRepository.findById(order.carId);
        let user: any = undefined;
        if (this.userRepository) {
          const userObj = await this.userRepository.findById(order.userId);
          if (userObj) {
            user = { name: userObj.name, email: userObj.email };
          }
        }
        return {
          ...order,
          car: car || undefined,
          user: user || { name: 'Customer', email: 'user@example.com' },
        };
      })
    );
  }

  async cancelOrder(orderId: string, userId?: string): Promise<Order> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) throw new Error('Order not found');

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

    const car = await this.carRepository.findById(order.carId);
    if (car) {
      await this.carRepository.update(car.id, {
        quantity: (car.quantity ?? 0) + 1,
        status: 'AVAILABLE',
      });
    }

    return updatedOrder!;
  }
}