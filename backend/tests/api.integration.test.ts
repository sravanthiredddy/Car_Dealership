import request from 'supertest';
import { createApp } from '../src/app';

describe('API Integration Endpoints', () => {
  const app = createApp();
  let adminToken: string;
  let userToken: string;
  let createdCarId: string;

  beforeAll(async () => {
    // 1. Register & Login Admin
    await request(app).post('/api/auth/register').send({
      name: 'Admin Boss',
      email: 'admin@dealership.com',
      password: 'AdminPassword123!',
      role: 'ADMIN',
    });

    const adminLoginRes = await request(app).post('/api/auth/login').send({
      email: 'admin@dealership.com',
      password: 'AdminPassword123!',
    });
    adminToken = adminLoginRes.body.token;

    // 2. Register & Login Regular User
    await request(app).post('/api/auth/register').send({
      name: 'Customer Bob',
      email: 'bob@example.com',
      password: 'UserPassword123!',
      role: 'USER',
    });

    const userLoginRes = await request(app).post('/api/auth/login').send({
      email: 'bob@example.com',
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
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.make).toBe('Audi');
    createdCarId = res.body.id;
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
    expect(res.body.status).toBe('PENDING');
    expect(res.body.carId).toBe(createdCarId);
  });

  it('GET /api/orders/my-orders - should list orders for logged-in user', async () => {
    const res = await request(app)
      .get('/api/orders/my-orders')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
  });
});