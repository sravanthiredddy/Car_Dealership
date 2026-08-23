# Raw AI Prompts & Interaction Logs (Incubyte TDD Kata)

### Prompt 1: Project Architecture & Repository Pattern Setup
> How should I architect a modular full-stack application for a Car Dealership inventory system using Express, TypeScript, and the Repository Pattern? I want clean separation of concerns across controllers/routes, service layers, and repository interfaces so I can test with in-memory repositories first and migrate to a persistent database later.

---

### Prompt 2: Core Domain Model & Interface Definitions
> How should I define the TypeScript domain models for `Car`, `User`, `Order`, and their associated Data Transfer Objects (DTOs) like `CreateCarDTO`, `CreateOrderDTO`, and `CarFilterDTO` to ensure strict type safety across the application?

---

### Prompt 3: TDD Car Service & In-Memory Repositories
> How do I write Jest unit tests for `CarService` following the Red-Green-Refactor pattern? I need tests for listing cars with filters, fetching a car by ID, creating a car, and handling validation errors when stock or price is negative.

---

### Prompt 4: User Authentication & Role-Based Middleware
> Module '"../middlewares/auth.middleware"' has no exported member 'authenticateToken'.ts(2305) and 'requireAdmin'.
> 
> How do I implement secure JWT token authentication with role-based checks (`USER` vs `ADMIN`) in Express middleware to protect vehicle addition, updating, and deletion endpoints?

---

### Prompt 5: Route Integration & Admin Visibility Endpoints
> import { Router } from 'express';
> import { AuthService } from '../services/auth.service';
> import { CarService } from '../services/car.service';
> import { OrderService } from '../services/order.service';
> import { authenticateToken, requireAdmin, AuthRequest } from '../middlewares/auth.middleware';
> 
> in this where should i have to add this // Admin Route: View all user reservations
> router.get('/orders/all', authenticateToken, requireAdmin, async (_req: AuthRequest, res) => {
>   try {
>     const orders = await orderService.getAllOrders();
>     res.status(200).json(orders);
>   } catch (err: any) {
>     res.status(500).json({ error: err.message || 'Failed to fetch all orders' });
>   }
> });

---

### Prompt 6: Database Persistence Migration with Prisma & SQLite
> How do I migrate my in-memory backend to a persistent SQLite database using Prisma ORM? How should the `schema.prisma` file be configured for `User`, `Car`, and `Order` models with proper relations?

---

### Prompt 7: Repository Implementation & Interface Binding
> import express, { Application } from 'express';
> import {
>   PrismaUserRepository,
>   PrismaCarRepository,
>   PrismaOrderRepository,
> } from './repositories/prisma.repository';
> 
> const userRepo = new PrismaUserRepository();
> const carRepo = new PrismaCarRepository();
> const orderRepo = new PrismaOrderRepository();
> 
> const orderService = new OrderService(orderRepository, carRepository, userRepository);
> 
> Argument of type 'PrismaOrderRepository' is not assignable to parameter of type 'IOrderRepository'.
> Property 'findAll' is missing in type 'PrismaOrderRepository' but required in type 'IOrderRepository'.ts(2345)

---

### Prompt 8: Strict TypeScript Compiler Error Resolution
> this is order.service.ts code in this code at line 49 getting error:
> Type '{ car: Car | null; id: string; userId: string; carId: string; totalPrice: number; status: OrderStatus; createdAt: Date; updatedAt: Date; }[]' is not assignable to type 'Order[]'.
>   Type '{ car: Car | null; id: string; userId: string; carId: string; totalPrice: number; status: OrderStatus; createdAt: Date; updatedAt: Date; }' is not assignable to type 'Order'.
>     Types of property 'car' are incompatible.
>       Type 'Car | null' is not assignable to type 'Partial<Car> | undefined'.
>         Type 'null' is not assignable to type 'Partial<Car> | undefined'.ts(2322)

---

### Prompt 9: Frontend React Components & State Synchronization
> Property 'handleDeleteCar' does not exist on type 'IntrinsicAttributes & CarCardProps'.
> 
> How do I build a modern React + Tailwind CSS dashboard allowing customers to reserve cars and admins to add vehicles, adjust prices, restock quantities, and view real-time booking lists?

---

### Prompt 10: Admin Dashboard State & Data Fetching Debug
> now also i cant see anything in admin->reservations. How do I properly fetch and display user reservation details on the admin page while preserving JWT authorization headers?

---

### Prompt 11: End-to-End TDD Test Suite Execution & Assertion Alignment
> C:\Users\srava\Documents\Car_Dealership\backend>npm test
> 
> > backend@1.0.0 test
> > jest
> 
>   PASS tests/health.test.ts
>   PASS tests/car.service.test.ts
>   FAIL tests/order.service.test.ts
>   ● OrderService › should create an order and update car status to RESERVED
> 
>     expect(received).toBe(expected) // Object.is equality
>     Expected: "PENDING"
>     Received: "CONFIRMED"
> 
>        37 | expect(order.status).toBe('PENDING');
> 
>   ● OrderService › should complete an order and mark car status as SOLD
>     TypeError: orderService.completeOrder is not a function
>        61 | const completed = await orderService.completeOrder(order.id);
> 
>   PASS tests/auth.service.test.ts
>   PASS tests/api.integration.test.ts
> 
> Test Suites: 1 failed, 4 passed, 5 total
> Tests: 3 failed, 25 passed, 28 total
> Ran all test suites. How do I fix the order service test assertions to align with the real-time stock reduction and cancellation flow?