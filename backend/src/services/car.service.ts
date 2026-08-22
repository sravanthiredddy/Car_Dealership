import * as crypto from 'crypto';
import { ICarRepository } from '../repositories/car.repository';
import { Car, CreateCarDTO, UpdateCarDTO, CarFilterDTO } from '../models/car.model';

export class CarService {
  constructor(private carRepository: ICarRepository) {}

  async createCar(data: CreateCarDTO): Promise<Car> {
    if (data.price <= 0) {
      throw new Error('Price must be greater than 0');
    }
    if (data.year < 1900 || data.year > new Date().getFullYear() + 1) {
      throw new Error('Invalid vehicle year');
    }

    const qty = data.quantity !== undefined ? Number(data.quantity) : 1;

    const newCar: Car = {
      id: crypto.randomUUID(),
      make: data.make,
      model: data.model,
      year: data.year,
      price: Number(data.price),
      mileage: data.mileage,
      quantity: qty,
      status: qty > 0 ? 'AVAILABLE' : 'SOLD',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return this.carRepository.create(newCar);
  }

  async getCarById(id: string): Promise<Car> {
    const car = await this.carRepository.findById(id);
    if (!car) {
      throw new Error('Car not found');
    }
    return car;
  }

  async listCars(filter?: CarFilterDTO): Promise<Car[]> {
    return this.carRepository.findAll(filter);
  }

  async updateCar(id: string, updates: UpdateCarDTO): Promise<Car> {
    const existing = await this.carRepository.findById(id);
    if (!existing) {
      throw new Error('Car not found');
    }

    const payload: Partial<Car> = { ...updates, updatedAt: new Date() };

    // 1. Price validation & update
    if (updates.price !== undefined) {
      const parsedPrice = Number(updates.price);
      if (isNaN(parsedPrice) || parsedPrice <= 0) {
        throw new Error('Price must be greater than 0');
      }
      payload.price = parsedPrice;
    }

    // 2. Quantity & Status restock logic
    if (updates.quantity !== undefined) {
      const parsedQty = Number(updates.quantity);
      if (isNaN(parsedQty) || parsedQty < 0) {
        throw new Error('Quantity cannot be negative');
      }
      payload.quantity = parsedQty;

      // Automatically switch between AVAILABLE and SOLD
      if (!updates.status) {
        payload.status = parsedQty > 0 ? 'AVAILABLE' : 'SOLD';
      }
    }

    const updated = await this.carRepository.update(id, payload);
    if (!updated) {
      throw new Error('Car not found');
    }
    return updated;
  }

  async deleteCar(id: string): Promise<boolean> {
  const car = await this.carRepository.findById(id);
  if (!car) {
    throw new Error('Car not found');
  }
  return await this.carRepository.delete(id);
}
}