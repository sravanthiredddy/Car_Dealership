import { OrderService } from '../src/services/order.service';
import { InMemoryOrderRepository } from '../src/repositories/order.repository';
import { InMemoryCarRepository } from '../src/repositories/car.repository';
import { Car } from '../src/models/car.model';

describe('OrderService', () => {
  let orderService: OrderService;
  let orderRepository: InMemoryOrderRepository;
  let carRepository: InMemoryCarRepository;
  let testCar: Car;

  beforeEach(async () => {
    orderRepository = new InMemoryOrderRepository();
    carRepository = new InMemoryCarRepository();
    orderService = new OrderService(orderRepository, carRepository);

    testCar = await carRepository.create({
      id: 'car-123',
      make: 'Porsche',
      model: '911',
      year: 2023,
      price: 120000,
      mileage: 3000,
      status: 'AVAILABLE',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  });

  it('should create an order and update car status to RESERVED', async () => {
    const order = await orderService.createOrder({
      userId: 'user-001',
      carId: testCar.id,
    });

    expect(order).toHaveProperty('id');
    expect(order.status).toBe('PENDING');
    expect(order.totalPrice).toBe(120000);

    const updatedCar = await carRepository.findById(testCar.id);
    expect(updatedCar?.status).toBe('RESERVED');
  });

  it('should reject order creation if car is already RESERVED or SOLD', async () => {
    await carRepository.update(testCar.id, { status: 'RESERVED' });

    await expect(
      orderService.createOrder({
        userId: 'user-002',
        carId: testCar.id,
      })
    ).rejects.toThrow('Cannot reserve car with status: RESERVED');
  });

  it('should complete an order and mark car status as SOLD', async () => {
    const order = await orderService.createOrder({
      userId: 'user-001',
      carId: testCar.id,
    });

    const completed = await orderService.completeOrder(order.id);
    expect(completed.status).toBe('COMPLETED');

    const updatedCar = await carRepository.findById(testCar.id);
    expect(updatedCar?.status).toBe('SOLD');
  });

  it('should cancel an order and return car status to AVAILABLE', async () => {
    const order = await orderService.createOrder({
      userId: 'user-001',
      carId: testCar.id,
    });

    const cancelled = await orderService.cancelOrder(order.id);
    expect(cancelled.status).toBe('CANCELLED');

    const updatedCar = await carRepository.findById(testCar.id);
    expect(updatedCar?.status).toBe('AVAILABLE');
  });
});