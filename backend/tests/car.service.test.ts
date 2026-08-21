import { CarService } from '../src/services/car.service';
import { InMemoryCarRepository } from '../src/repositories/car.repository';

describe('CarService', () => {
  let carService: CarService;
  let carRepository: InMemoryCarRepository;

  beforeEach(() => {
    carRepository = new InMemoryCarRepository();
    carService = new CarService(carRepository);
  });

  it('should create a car with AVAILABLE status', async () => {
    const car = await carService.createCar({
      make: 'Toyota',
      model: 'Camry',
      year: 2022,
      price: 25000,
      mileage: 15000,
    });

    expect(car).toHaveProperty('id');
    expect(car.make).toBe('Toyota');
    expect(car.status).toBe('AVAILABLE');
  });

  it('should reject creating a car with non-positive price', async () => {
    await expect(
      carService.createCar({
        make: 'Honda',
        model: 'Civic',
        year: 2021,
        price: -500,
        mileage: 20000,
      })
    ).rejects.toThrow('Price must be greater than 0');
  });

  it('should filter cars by make and price range', async () => {
    await carService.createCar({ make: 'BMW', model: 'M3', year: 2023, price: 75000, mileage: 5000 });
    await carService.createCar({ make: 'Audi', model: 'A4', year: 2021, price: 35000, mileage: 25000 });
    await carService.createCar({ make: 'BMW', model: '330i', year: 2020, price: 40000, mileage: 30000 });

    const results = await carService.listCars({ make: 'BMW', maxPrice: 50000 });
    expect(results).toHaveLength(1);
    expect(results[0].model).toBe('330i');
  });

  it('should update car details and status', async () => {
    const car = await carService.createCar({
      make: 'Ford',
      model: 'Mustang',
      year: 2021,
      price: 32000,
      mileage: 12000,
    });

    const updated = await carService.updateCar(car.id, { price: 31000, status: 'RESERVED' });
    expect(updated.price).toBe(31000);
    expect(updated.status).toBe('RESERVED');
  });

  it('should delete a car by id', async () => {
    const car = await carService.createCar({
      make: 'Tesla',
      model: 'Model 3',
      year: 2022,
      price: 42000,
      mileage: 8000,
    });

    await carService.deleteCar(car.id);
    await expect(carService.getCarById(car.id)).rejects.toThrow('Car not found');
  });
});