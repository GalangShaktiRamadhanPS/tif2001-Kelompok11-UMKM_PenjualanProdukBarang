const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');

async function getAvailablePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const { port } = server.address();
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return port;
}

test('authentication, checkout, stock, and admin API acceptance flows', async (t) => {
  const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'localkarya-api-acceptance-'));
  const port = await getAvailablePort();
  const adminEmail = 'admin@api-test.local';
  const adminPassword = 'admin-password-test';
  const child = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: {
      ...process.env,
      PORT: String(port),
      DATABASE_PATH: path.join(temporaryDirectory, 'test.sqlite'),
      JWT_SECRET: 'test-api-acceptance-secret',
      ADMIN_NAME: 'API Test Admin',
      ADMIN_EMAIL: adminEmail,
      ADMIN_PASSWORD: adminPassword,
      CORS_ORIGIN: 'http://127.0.0.1:5173',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let output = '';
  child.stdout.on('data', (chunk) => { output += chunk.toString(); });
  child.stderr.on('data', (chunk) => { output += chunk.toString(); });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill();
      await new Promise((resolve) => child.once('exit', resolve));
    }
    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  });

  const baseUrl = `http://127.0.0.1:${port}/api`;
  const deadline = Date.now() + 10000;
  let healthy = false;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${baseUrl}/health`);
      if (response.ok) {
        healthy = true;
        break;
      }
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  assert.equal(healthy, true, `Backend did not start. Output: ${output}`);

  async function request(method, endpoint, body, token) {
    const response = await fetch(`${baseUrl}${endpoint}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const responseBody = await response.text();
    return {
      status: response.status,
      body: responseBody ? JSON.parse(responseBody) : null,
    };
  }
  const post = (endpoint, body, token) => request('POST', endpoint, body, token);
  const patch = (endpoint, body, token) => request('PATCH', endpoint, body, token);
  const get = (endpoint, token) => request('GET', endpoint, undefined, token);
  const put = (endpoint, body, token) => request('PUT', endpoint, body, token);
  const remove = (endpoint, token) => request('DELETE', endpoint, undefined, token);

  assert.equal((await post('/auth/register', { name: '', email: 'bad-email', password: 'short' })).status, 400);
  const registered = await post('/auth/register', {
    name: 'Test Buyer',
    email: 'buyer@api-test.local',
    password: 'buyer-password-123',
  });
  assert.equal(registered.status, 201);
  assert.equal(registered.body.user.role, 'customer');
  assert.equal('password_hash' in registered.body.user, false);
  const duplicateRegistration = await post('/auth/register', {
    name: 'Duplicate Buyer',
    email: 'buyer@api-test.local',
    password: 'buyer-password-123',
  });
  assert.equal(duplicateRegistration.status, 409, `${JSON.stringify(duplicateRegistration.body)} ${output}`);

  assert.equal((await post('/auth/login', {
    email: 'buyer@api-test.local',
    password: 'wrong-password-123',
  })).status, 401);
  const buyerLogin = await post('/auth/login', {
    email: 'buyer@api-test.local',
    password: 'buyer-password-123',
  });
  assert.equal(buyerLogin.status, 200);
  assert.equal((await get('/admin/dashboard')).status, 401);
  assert.equal((await get('/admin/dashboard', buyerLogin.body.token)).status, 403);
  assert.equal((await get('/admin/orders', buyerLogin.body.token)).status, 403);

  const adminLogin = await post('/auth/login', { email: adminEmail, password: adminPassword });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.body.token;
  assert.equal((await post('/products', {
    name: 'Forbidden Product',
    category: 'Aksesoris',
    price: 10000,
    stock: 1,
  }, buyerLogin.body.token)).status, 403);

  const invalidProduct = await post('/products', {
    name: 'Invalid Product',
    category: 'Unknown',
    price: -1,
    stock: 1,
  }, adminToken);
  assert.equal(invalidProduct.status, 400);

  const createdProduct = await post('/products', {
    name: 'Produk Uji',
    description: 'Fixture API',
    category: 'Aksesoris',
    price: 25000,
    stock: 3,
  }, adminToken);
  assert.equal(createdProduct.status, 201);
  const productId = createdProduct.body.id;
  assert.equal(createdProduct.body.stock, 3);
  assert.equal((await get(`/products/${productId}`)).body.name, 'Produk Uji');

  const updatedProduct = await put(`/products/${productId}`, {
    name: 'Produk Uji Diperbarui',
    category: 'Aksesoris',
    price: 30000,
    stock: 3,
  }, adminToken);
  assert.equal(updatedProduct.status, 200);
  assert.equal(updatedProduct.body.name, 'Produk Uji Diperbarui');
  assert.equal((await remove(`/products/${productId}`, buyerLogin.body.token)).status, 403);

  const buyerTwo = await post('/auth/register', {
    name: 'Buyer Two',
    email: 'buyer-two@api-test.local',
    password: 'buyer-two-password-123',
  });
  const createdOrder = await post('/orders', { items: [{ productId, quantity: 2 }] }, buyerLogin.body.token);
  assert.equal(createdOrder.status, 201);
  assert.equal(createdOrder.body.total, 60000);
  assert.equal(createdOrder.body.status, 'pending');
  assert.equal((await get(`/products/${productId}`)).body.stock, 1);
  assert.equal((await post('/orders', { items: [{ productId, quantity: 2 }] }, buyerLogin.body.token)).status, 409);
  assert.equal((await post('/orders', { items: [{ productId, quantity: 0 }] }, buyerLogin.body.token)).status, 400);
  assert.equal((await get('/orders/me', buyerLogin.body.token)).body.length, 1);

  assert.equal((await patch(`/orders/${createdOrder.body.id}/cancel`, {}, buyerTwo.body.token)).status, 404);
  assert.equal((await patch(`/orders/${createdOrder.body.id}/cancel`, {}, buyerLogin.body.token)).status, 200);
  assert.equal((await get(`/products/${productId}`)).body.stock, 3);
  assert.equal((await patch(`/orders/${createdOrder.body.id}/cancel`, {}, buyerLogin.body.token)).status, 409);
  assert.equal((await get(`/products/${productId}`)).body.stock, 3);

  const secondOrder = await post('/orders', { items: [{ productId, quantity: 1 }] }, buyerLogin.body.token);
  assert.equal(secondOrder.status, 201);
  assert.equal((await patch(`/admin/orders/${secondOrder.body.id}/status`, { status: 'processing' }, buyerLogin.body.token)).status, 403);
  assert.equal((await patch(`/admin/orders/${secondOrder.body.id}/status`, { status: 'processing' }, adminToken)).status, 200);
  assert.equal((await patch(`/admin/orders/${secondOrder.body.id}/status`, { status: 'shipped' }, adminToken)).status, 200);
  assert.equal((await patch(`/orders/${secondOrder.body.id}/cancel`, {}, buyerLogin.body.token)).status, 409);
  assert.equal((await patch(`/admin/orders/${secondOrder.body.id}/status`, { status: 'invalid' }, adminToken)).status, 400);
  assert.equal((await patch('/admin/orders/999999/status', { status: 'completed' }, adminToken)).status, 404);
  assert.equal((await patch(`/admin/orders/${secondOrder.body.id}/status`, { status: 'cancelled' }, adminToken)).status, 200);
  assert.equal((await get(`/products/${productId}`)).body.stock, 3);
  assert.equal((await patch(`/admin/orders/${secondOrder.body.id}/status`, { status: 'processing' }, adminToken)).status, 409);
  assert.equal((await get(`/products/${productId}`)).body.stock, 3);

  const dashboard = await get('/admin/dashboard', adminToken);
  assert.equal(dashboard.status, 200);
  assert.ok(dashboard.body.lowStockProducts >= 2);
  assert.equal(dashboard.body.totalOrders, 2);
  assert.equal((await get('/admin/orders', adminToken)).body.length, 2);

  const disposableProduct = await post('/products', {
    name: 'Produk Hapus',
    category: 'Batik',
    price: 1000,
    stock: 0,
  }, adminToken);
  assert.equal(disposableProduct.status, 201);
  assert.equal((await remove(`/products/${disposableProduct.body.id}`, adminToken)).status, 204);
  assert.equal((await get(`/products/${disposableProduct.body.id}`)).status, 404);
});
