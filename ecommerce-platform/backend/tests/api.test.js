const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const request = require('supertest');
const { createApp } = require('../src/createApp');

function createTestApp() {
  const uniqueId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const testRoot = path.join(os.tmpdir(), `ecommerce-backend-test-${uniqueId}`);

  return {
    app: createApp({
      rootDir: testRoot,
      dataFile: path.join(testRoot, 'data', 'store.json'),
      uploadsDir: path.join(testRoot, 'uploads'),
      jwtSecret: 'test-secret',
    }),
    cleanup: () => fs.rm(testRoot, { recursive: true, force: true }),
  };
}

describe('Auth API', () => {
  let app;
  let cleanup;

  beforeEach(() => {
    const testApp = createTestApp();
    app = testApp.app;
    cleanup = testApp.cleanup;
  });

  afterEach(async () => {
    await cleanup?.();
  });

  test('POST /api/auth/register should create a new user', async () => {
    const uniqueEmail = `test-${Date.now()}@example.com`;
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: uniqueEmail,
        password: 'password123'
      });
    
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe(uniqueEmail);
  });

  test('POST /api/auth/login should authenticate seeded admin user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@example.com',
        password: 'Admin123!'
      });
    
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.role).toBe('admin');
  });

  test('GET /api/auth/me should return the authenticated user', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'customer@example.com',
        password: 'Customer123!'
      });

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.token}`);

    expect(meRes.statusCode).toBe(200);
    expect(meRes.body.user.email).toBe('customer@example.com');
    expect(meRes.body.user).not.toHaveProperty('passwordHash');
  });
});

describe('Products API', () => {
  let app;
  let cleanup;

  beforeEach(() => {
    const testApp = createTestApp();
    app = testApp.app;
    cleanup = testApp.cleanup;
  });

  afterEach(async () => {
    await cleanup?.();
  });

  test('GET /api/products should return list of products', async () => {
    const res = await request(app).get('/api/products');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('items');
    expect(Array.isArray(res.body.items)).toBe(true);
  });

  test('GET /api/products with search filter', async () => {
    const res = await request(app).get('/api/products?search=Headphones');
    expect(res.statusCode).toBe(200);
    res.body.items.forEach(p => {
      expect(p.name).toMatch(/Headphones/i);
    });
  });

  test('GET /api/products supports pagination metadata', async () => {
    const res = await request(app).get('/api/products?limit=3&page=2');

    expect(res.statusCode).toBe(200);
    expect(res.body.pagination).toMatchObject({
      page: 2,
      limit: 3,
      totalPages: 3,
      hasNextPage: true,
      hasPreviousPage: true,
    });
    expect(res.body.items).toHaveLength(3);
  });
});

describe('Cart and admin API', () => {
  let app;
  let cleanup;

  beforeEach(() => {
    const testApp = createTestApp();
    app = testApp.app;
    cleanup = testApp.cleanup;
  });

  afterEach(async () => {
    await cleanup?.();
  });

  test('customer cart supports add, update, and clear flows', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'customer@example.com',
        password: 'Customer123!'
      });

    const authHeader = { Authorization: `Bearer ${loginRes.body.token}` };

    const addRes = await request(app)
      .post('/api/cart/items')
      .set(authHeader)
      .send({ productId: 'prod-4', quantity: 2 });

    expect(addRes.statusCode).toBe(201);
    expect(addRes.body.items).toHaveLength(1);
    expect(addRes.body.summary.total).toBeGreaterThan(0);

    const itemId = addRes.body.items[0].id;

    const updateRes = await request(app)
      .patch(`/api/cart/items/${itemId}`)
      .set(authHeader)
      .send({ quantity: 5 });

    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.items[0].quantity).toBe(5);
    expect(updateRes.body.summary.itemsCount).toBe(5);

    const clearRes = await request(app)
      .delete('/api/cart/items')
      .set(authHeader);

    expect(clearRes.statusCode).toBe(200);
    expect(clearRes.body.items).toEqual([]);
    expect(clearRes.body.summary).toMatchObject({
      itemsCount: 0,
      subtotal: 0,
      shipping: 0,
      total: 0,
    });
  });

  test('non-admin users cannot create products', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'customer@example.com',
        password: 'Customer123!'
      });

    const res = await request(app)
      .post('/api/admin/products')
      .set('Authorization', `Bearer ${loginRes.body.token}`)
      .field('name', 'Forbidden Product')
      .field('description', 'Should not be created')
      .field('category', 'Electronics')
      .field('price', '49.99')
      .field('stock', '5');

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toBe('Admin access required');
  });
});
