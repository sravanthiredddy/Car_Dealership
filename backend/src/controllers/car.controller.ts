import { Request, Response } from 'express';
import { prisma } from '../repositories/prisma.repository';

export class CarController {
  async getAllCars(req: Request, res: Response): Promise<void> {
    try {
      const { make, maxPrice, status } = req.query;
      const where: any = {};
      if (make) where.make = { contains: String(make) };
      if (maxPrice) where.price = { lte: Number(maxPrice) };
      if (status) where.status = String(status);

      const cars = await prisma.car.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      });
      res.json(cars);
    } catch (error) {
      res.status(500).json({ error: 'Failed to retrieve cars' });
    }
  }

  async getCarById(req: Request, res: Response): Promise<void> {
    try {
      const id = String(req.params.id);
      const car = await prisma.car.findUnique({ where: { id } });
      if (!car) {
        res.status(404).json({ error: 'Car not found' });
        return;
      }
      res.json(car);
    } catch (error) {
      res.status(500).json({ error: 'Failed to retrieve car' });
    }
  }

  async createCar(req: Request, res: Response): Promise<void> {
    try {
      const { make, model, year, price, mileage, quantity } = req.body;
      const qty = quantity !== undefined ? Number(quantity) : 1;

      const car = await prisma.car.create({
        data: {
          make: String(make),
          model: String(model),
          year: Number(year),
          price: Number(price),
          mileage: Number(mileage),
          quantity: qty,
          status: qty > 0 ? 'AVAILABLE' : 'SOLD',
        },
      });
      res.status(201).json(car);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create vehicle' });
    }
  }

  async updateCar(req: Request, res: Response): Promise<void> {
    try {
      const id = String(req.params.id);
      const { quantity, price, mileage, status, make, model, year } = req.body;
      const updateData: any = {};

      if (make !== undefined) updateData.make = String(make);
      if (model !== undefined) updateData.model = String(model);
      if (year !== undefined) updateData.year = Number(year);
      if (price !== undefined) updateData.price = Number(price);
      if (mileage !== undefined) updateData.mileage = Number(mileage);

      if (quantity !== undefined) {
        const qty = Number(quantity);
        updateData.quantity = qty;
        updateData.status = qty > 0 ? 'AVAILABLE' : 'SOLD';
      } else if (status !== undefined) {
        updateData.status = String(status);
      }

      const updated = await prisma.car.update({
        where: { id },
        data: updateData,
      });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update vehicle' });
    }
  }

  async deleteCar(req: Request, res: Response): Promise<void> {
    try {
      const id = String(req.params.id);
      await prisma.car.delete({
        where: { id },
      });
      res.status(200).json({ message: 'Car deleted successfully' });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete car' });
    }
  }
}