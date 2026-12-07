const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const bcrypt = require('bcryptjs');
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

test('password reset links are revealed locally and can only be used once', async (t) => {
  const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'localkarya-password-reset-'));
  const port = await getAvailablePort();
  const backendDirectory = path.join(__dirname, '..');
  const databasePath = path.join(temporaryDirectory, 'test.sqlite');
  const email = 'buyer@reset-test.local';
  const oldPassword = 'old-password-123';
  const newPassword = 'new-password-123';
  const legacyDatabase = new DatabaseSync(databasePath);
  legacyDatabase.exec(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  legacyDatabase.prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
    .run('Test Buyer', email, bcrypt.hashSync(oldPassword, 4));
  legacyDatabase.close();

  const child = spawn(process.execPath, ['src/server.js'], {
    cwd: backendDirectory,
    env: {
      ...process.env,
      PORT: String(port),
      DATABASE_PATH: databasePath,
      FRONTEND_URL: 'http://127.0.0.1:5173',
      JWT_SECRET: 'test-password-reset-secret',
      ADMIN_EMAIL: 'admin@reset-test.local',
      ADMIN_PASSWORD: 'admin-password-test',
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
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    return { status: response.status, body: await response.json() };
  }
  const post = (endpoint, body, token) => request('POST', endpoint, body, token);
  const patch = (endpoint, body, token) => request('PATCH', endpoint, body, token);

  const login = await post('/auth/login', { email, password: oldPassword });
  assert.equal(login.status, 200);

  const unknownAccount = await post('/auth/forgot-password', { email: 'unknown@reset-test.local' });
  const knownAccount = await post('/auth/forgot-password', { email });
  assert.equal(unknownAccount.status, 202);
  assert.deepEqual(knownAccount.body, unknownAccount.body);
  assert.doesNotMatch(JSON.stringify(knownAccount.body), /resetToken=/);

  const tokenDeadline = Date.now() + 3000;
  while (!output.includes('/?resetToken=') && Date.now() < tokenDeadline) {
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  const expiredToken = output.match(/\/\?resetToken=([a-f0-9]{64})/)?.[1];
  assert.ok(expiredToken, `Reset link was not printed. Backend output: ${output}`);

  const invalidReset = await post('/auth/reset-password', { token: 'invalid', password: newPassword });
  assert.equal(invalidReset.status, 400);

  const database = new DatabaseSync(databasePath);
  database.prepare('UPDATE password_reset_tokens SET expires_at = ? WHERE user_id = (SELECT id FROM users WHERE email = ?)')
    .run('2000-01-01T00:00:00.000Z', email);
  database.close();
  assert.equal((await post('/auth/reset-password', { token: expiredToken, password: newPassword })).status, 400);

  await post('/auth/forgot-password', { email });
  const tokens = [...output.matchAll(/\/\?resetToken=([a-f0-9]{64})/g)];
  const token = tokens[tokens.length - 1]?.[1];
  assert.ok(token, `Fresh reset link was not printed. Backend output: ${output}`);
  const reset = await post('/auth/reset-password', { token, password: newPassword });
  assert.equal(reset.status, 200);
  assert.equal((await post('/auth/reset-password', { token, password: newPassword })).status, 400);
  assert.equal((await post('/auth/login', { email, password: oldPassword })).status, 401);
  assert.equal((await post('/auth/login', { email, password: newPassword })).status, 200);

  const oldSession = await fetch(`${baseUrl}/orders/me`, {
    headers: { Authorization: `Bearer ${login.body.token}` },
  });
  assert.equal(oldSession.status, 401);

  const newLogin = await post('/auth/login', { email, password: newPassword });
  const otherCustomer = await post('/auth/register', {
    name: 'Other Customer',
    email: 'other@reset-test.local',
    password: 'other-password-123',
  });
  const stockBefore = await fetch(`${baseUrl}/products/1`).then((response) => response.json());
  const createdOrder = await post('/orders', { items: [{ productId: 1, quantity: 2 }] }, newLogin.body.token);
  assert.equal(createdOrder.status, 201);

  const forbiddenCancel = await patch(`/orders/${createdOrder.body.id}/cancel`, {}, otherCustomer.body.token);
  assert.equal(forbiddenCancel.status, 404);
  const cancelledOrder = await patch(`/orders/${createdOrder.body.id}/cancel`, {}, newLogin.body.token);
  assert.equal(cancelledOrder.status, 200);
  assert.equal(cancelledOrder.body.status, 'cancelled');
  assert.equal((await patch(`/orders/${createdOrder.body.id}/cancel`, {}, newLogin.body.token)).status, 409);

  const history = await fetch(`${baseUrl}/orders/me`, {
    headers: { Authorization: `Bearer ${newLogin.body.token}` },
  }).then((response) => response.json());
  assert.equal(history[0].status, 'cancelled');
  const stockAfter = await fetch(`${baseUrl}/products/1`).then((response) => response.json());
  assert.equal(stockAfter.stock, stockBefore.stock);
});
