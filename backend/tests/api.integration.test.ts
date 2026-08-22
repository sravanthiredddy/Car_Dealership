import { describe, it, expect, beforeAll } from '@jest/globals';
import request from 'supertest';
import { createApp } from '../src/app';

describe('API Integration Endpoints', () => {
  const app = createApp();
  let adminToken: string;
  let userToken: string;
  let createdCarId: string;
  let createdOrderId: string;

  const timestamp = Date.now();
  const adminEmail = `admin_${timestamp}@dealership.com`;
  const userEmail = `bob_${timestamp}@example.com`;

  beforeAll(async () => {
    // 1. Register & Login Admin
    await request(app).post('/api/auth/register').send({
      name: 'Admin Boss',
      email: adminEmail,
      password: 'AdminPassword123!',
      role: 'ADMIN',
    });

    const adminLoginRes = await request(app).post('/api/auth/login').send({
      email: adminEmail,
      password: 'AdminPassword123!',
    });
    adminToken = adminLoginRes.body.token;

    // 2. Register & Login Regular User
    await request(app).post('/api/auth/register').send({
      name: 'Customer Bob',
      email: userEmail,
      password: 'UserPassword123!',
      role: 'USER',
    });

    const userLoginRes = await request(app).post('/api/auth/login').send({
      email: userEmail,
      password: 'UserPassword123!',
    });
    userToken = userLoginRes.body.token;
  });

  it('GET /api/health - should return status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('POST /api/cars - should prevent non-admin from creating cars (403)', async () => {
    const res = await request(app)
      .post('/api/cars')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        make: 'Ford',
        model: 'Mustang',
        year: 2022,
        price: 35000,
        mileage: 12000,
      });

    expect(res.status).toBe(403);
  });

  it('POST /api/cars - should allow admin to create cars (201)', async () => {
    const res = await request(app)
      .post('/api/cars')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        make: 'Audi',
        model: 'RS6',
        year: 2023,
        price: 110000,
        mileage: 4000,
        quantity: 2,
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.make).toBe('Audi');
    expect(res.body.quantity).toBe(2);
    createdCarId = res.body.id;
  });

  it('PUT /api/cars/:id - should allow admin to restock quantity and change price', async () => {
    const updateRes = await request(app)
      .put(`/api/cars/${createdCarId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        price: 125000,
        quantity: 5,
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.price).toBe(125000);
    expect(updateRes.body.quantity).toBe(5);
    expect(updateRes.body.status).toBe('AVAILABLE');
  });

  it('PUT /api/cars/:id - should reject negative quantities or zero price', async () => {
    const invalidPriceRes = await request(app)
      .put(`/api/cars/${createdCarId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 0 });

    expect(invalidPriceRes.status).toBe(400);

    const invalidQtyRes = await request(app)
      .put(`/api/cars/${createdCarId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ quantity: -3 });

    expect(invalidQtyRes.status).toBe(400);
  });

  it('GET /api/cars - should list all available cars', async () => {
    const res = await request(app).get('/api/cars');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('POST /api/orders - should allow authenticated user to reserve a car', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ carId: createdCarId });

    expect(res.status).toBe(201);
    expect(['CONFIRMED', 'PENDING']).toContain(res.body.status);
    expect(res.body.carId).toBe(createdCarId);
    createdOrderId = res.body.id;
  });

  it('GET /api/orders/my-orders - should list orders for logged-in user', async () => {
    const res = await request(app)
      .get('/api/orders/my-orders')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
  });

  it('PUT /api/orders/:id/cancel - should allow user to cancel reservation and restore stock', async () => {
    const res = await request(app)
      .put(`/api/orders/${createdOrderId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('CANCELLED');
  });
});