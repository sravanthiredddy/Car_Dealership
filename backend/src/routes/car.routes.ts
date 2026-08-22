import { Router } from 'express';
import { CarController } from '../controllers/car.controller';
import { authMiddleware, adminOnlyMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const carController = new CarController();

router.get('/', (req, res) => carController.getAllCars(req, res));
router.get('/:id', (req, res) => carController.getCarById(req, res));
router.post('/', authMiddleware, adminOnlyMiddleware, (req, res) => carController.createCar(req, res));
router.put('/:id', authMiddleware, adminOnlyMiddleware, (req, res) => carController.updateCar(req, res));
router.delete('/:id', authMiddleware, adminOnlyMiddleware, (req, res) => carController.deleteCar(req, res));

export default router;