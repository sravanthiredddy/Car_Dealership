import { Car, CarFilterDTO } from '../models/car.model';

export interface ICarRepository {
  create(car: Car): Promise<Car>;
  findById(id: string): Promise<Car | null>;
  findAll(filter?: CarFilterDTO): Promise<Car[]>;
  update(id: string, updates: Partial<Car>): Promise<Car | null>;
  delete(id: string): Promise<boolean>;
}

export class InMemoryCarRepository implements ICarRepository {
  private cars: Car[] = [];

  async create(car: Car): Promise<Car> {
    this.cars.push(car);
    return car;
  }

  async findById(id: string): Promise<Car | null> {
    const car = this.cars.find((c) => c.id === id);
    return car || null;
  }

  async findAll(filter?: CarFilterDTO): Promise<Car[]> {
    if (!filter) return [...this.cars];

    return this.cars.filter((car) => {
      if (filter.make && !car.make.toLowerCase().includes(filter.make.toLowerCase())) return false;
      if (filter.model && !car.model.toLowerCase().includes(filter.model.toLowerCase())) return false;
      if (filter.minYear && car.year < filter.minYear) return false;
      if (filter.maxYear && car.year > filter.maxYear) return false;
      if (filter.minPrice && car.price < filter.minPrice) return false;
      if (filter.maxPrice && car.price > filter.maxPrice) return false;
      if (filter.status && car.status !== filter.status) return false;
      return true;
    });
  }

  async update(id: string, updates: Partial<Car>): Promise<Car | null> {
    const index = this.cars.findIndex((c) => c.id === id);
    if (index === -1) return null;

    this.cars[index] = {
      ...this.cars[index],
      ...updates,
      updatedAt: new Date(),
    };
    return this.cars[index];
  }

  async delete(id: string): Promise<boolean> {
    const initialLength = this.cars.length;
    this.cars = this.cars.filter((c) => c.id !== id);
    return this.cars.length < initialLength;
  }
}