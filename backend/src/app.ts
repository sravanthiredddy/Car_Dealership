import express, { Application } from 'express';
import cors from 'cors';
import { AuthService } from './services/auth.service';
import { CarService } from './services/car.service';
import { OrderService } from './services/order.service';
import {
  PrismaUserRepository,
  PrismaCarRepository,
  PrismaOrderRepository,
} from './repositories/prisma.repository';
import { createApiRouter } from './routes/api.routes';

export const createApp = (): Application => {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // Persistent database repositories
  const userRepo = new PrismaUserRepository();
  const carRepo = new PrismaCarRepository();
  const orderRepo = new PrismaOrderRepository();

  const authService = new AuthService(userRepo);
  const carService = new CarService(carRepo);
  const orderService = new OrderService(orderRepo, carRepo, userRepo);

  const apiRouter = createApiRouter(authService, carService, orderService);
  app.use('/api', apiRouter);

  return app;
};