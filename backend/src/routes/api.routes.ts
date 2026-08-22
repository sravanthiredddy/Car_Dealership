import { Router } from 'express';
import { AuthService } from '../services/auth.service';
import { CarService } from '../services/car.service';
import { OrderService } from '../services/order.service';
import { authenticateToken, requireAdmin, AuthRequest } from '../middlewares/auth.middleware';

export const createApiRouter = (
  authService: AuthService,
  carService: CarService,
  orderService: OrderService
): Router => {
  const router = Router();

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
      res.status(400).json({ error: err.message || 'Registration failed' });
    }
  });

  router.post('/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      res.status(200).json(result);
    } catch (err: any) {
      res.status(401).json({ error: err.message || 'Invalid credentials' });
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
      const car = await carService.getCarById(String(req.params.id));
      res.status(200).json(car);
    } catch (err: any) {
      res.status(404).json({ error: err.message });
    }
  });

  router.post('/cars', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const car = await carService.createCar(req.body);
      res.status(201).json(car);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // Admin Route: Update Vehicle details (restock quantity, change price, etc.)
  router.put('/cars/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const updated = await carService.updateCar(String(req.params.id), req.body);
      res.status(200).json(updated);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  router.delete('/cars/:id', authenticateToken, requireAdmin, async (req: AuthRequest, res) => {
    try {
      await carService.deleteCar(String(req.params.id));
      res.status(200).json({ message: 'Car deleted successfully' });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // Order Routes
  router.post('/orders', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const userId = req.user?.id || req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: 'User unauthorized' });
        return;
      }

      const order = await orderService.createOrder({
        userId,
        carId: req.body.carId,
      });
      res.status(201).json(order);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // Admin Route: View all user reservations
  router.get('/orders/all', authenticateToken, requireAdmin, async (_req: AuthRequest, res) => {
    try {
      const orders = await orderService.getAllOrders();
      res.status(200).json(orders);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch all orders' });
    }
  });

  router.get('/orders/my-orders', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const userId = req.user?.id || req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: 'User unauthorized' });
        return;
      }

      const orders = await orderService.getUserOrders(userId);
      res.status(200).json(orders);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  router.put('/orders/:id/cancel', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const orderId = String(req.params.id);
      const updated = await orderService.cancelOrder(orderId);
      res.status(200).json(updated);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  return router;
};