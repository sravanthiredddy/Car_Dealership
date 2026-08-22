import { Router } from 'express';
import { CarController } from '../controllers/car.controller';
import { authenticateToken, requireAdmin } from '../middlewares/auth.middleware';

const router = Router();
const carController = new CarController();

router.get('/', carController.getAllCars);
router.get('/:id', carController.getCarById);
router.post('/', authenticateToken, requireAdmin, carController.createCar);
router.put('/:id', authenticateToken, requireAdmin, carController.updateCar);
router.delete('/:id', authenticateToken, requireAdmin, carController.deleteCar);

export default router;