import { Car } from './car.model';

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export interface Order {
  id: string;
  userId: string;
  carId: string;
  totalPrice: number;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
  car?: Partial<Car>;
}

export type CreateOrderDTO = {
  userId: string;
  carId: string;
};