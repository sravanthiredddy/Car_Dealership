import { Router } from 'express';
import { AuthService } from '../services/auth.service';
import { CarService } from '../services/car.service';
import { OrderService } from '../services/order.service';
import { createAuthMiddleware, requireRole, AuthenticatedRequest } from '../middlewares/auth.middleware';

export const createApiRouter = (
  authService: AuthService,
  carService: CarService,
  orderService: OrderService
): Router => {
  const router = Router();
  const authenticate = createAuthMiddleware(authService);

  // Health
  router.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  // Auth Routes
  router.post('/auth/register', async (req, res) => {
    try {
      const user = await authService.register(req.body);
      res.status(201).json(user);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  router.post('/auth/login', async (req, res) => {
    try {
      const result = await authService.login(req.body);
      res.status(200).json(result);
    } catch (err: any) {
      res.status(401).json({ error: err.message });
    }
  });

  // Car Routes
  router.get('/cars', async (req, res) => {
    try {
      const filter = {
        make: req.query.make as string | undefined,
        model: req.query.model as string | undefined,
        minYear: req.query.minYear ? parseInt(req.query.minYear as string, 10) : undefined,
        maxYear: req.query.maxYear ? parseInt(req.query.maxYear as string, 10) : undefined,
        minPrice: req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined,
        maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined,
      };
      const cars = await carService.listCars(filter);
      res.status(200).json(cars);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  router.get('/cars/:id', async (req, res) => {
    try {
      const car = await carService.getCarById(req.params.id);
      res.status(200).json(car);
    } catch (err: any) {
      res.status(404).json({ error: err.message });
    }
  });

  router.post('/cars', authenticate, requireRole(['ADMIN']), async (req, res) => {
    try {
      const car = await carService.createCar(req.body);
      res.status(201).json(car);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // Order Routes
  router.post('/orders', authenticate, async (req: AuthenticatedRequest, res) => {
    try {
      const order = await orderService.createOrder({
        userId: req.user!.id,
        carId: req.body.carId,
      });
      res.status(201).json(order);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  router.get('/orders/my-orders', authenticate, async (req: AuthenticatedRequest, res) => {
    try {
      const orders = await orderService.getUserOrders(req.user!.id);
      res.status(200).json(orders);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};