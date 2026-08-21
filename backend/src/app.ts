import express, { Application } from 'express';
import cors from 'cors';
import { AuthService } from './services/auth.service';
import { CarService } from './services/car.service';
import { OrderService } from './services/order.service';
import { InMemoryUserRepository } from './repositories/user.repository';
import { InMemoryCarRepository } from './repositories/car.repository';
import { InMemoryOrderRepository } from './repositories/order.repository';
import { createApiRouter } from './routes/api.routes';

export const createApp = (): Application => {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // Instantiate Repositories and Services
  const userRepo = new InMemoryUserRepository();
  const carRepo = new InMemoryCarRepository();
  const orderRepo = new InMemoryOrderRepository();

  const authService = new AuthService(userRepo);
  const carService = new CarService(carRepo);
  const orderService = new OrderService(orderRepo, carRepo);

  const apiRouter = createApiRouter(authService, carService, orderService);
  app.use('/api', apiRouter);

  return app;
};