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

    const newCar: Car = {
      id: crypto.randomUUID(),
      ...data,
      status: 'AVAILABLE',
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
    if (updates.price !== undefined && updates.price <= 0) {
      throw new Error('Price must be greater than 0');
    }

    const updated = await this.carRepository.update(id, updates);
    if (!updated) {
      throw new Error('Car not found');
    }
    return updated;
  }

  async deleteCar(id: string): Promise<void> {
    const deleted = await this.carRepository.delete(id);
    if (!deleted) {
      throw new Error('Car not found');
    }
  }
}