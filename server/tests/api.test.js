import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

// Đặt biến môi trường trước khi import app (dùng stub repository cho các test đơn vị/middleware)
process.env.JWT_SECRET = 'test-secret-key-at-least-32-chars-long';
process.env.DB_NAME = 'sport_shop';

const { createApp } = await import('../src/app.js');
const { requireRole } = await import('../src/middlewares/requireRole.js');
const { usersRepository } = await import('../src/modules/users/users.repository.js');
const { ordersRepository } = await import('../src/modules/orders/orders.repository.js');
const { ordersService } = await import('../src/modules/orders/orders.service.js');
const { cartRepository } = await import('../src/modules/cart/cart.repository.js');
const { cartService } = await import('../src/modules/cart/cart.service.js');

async function startTestServer() {
  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

test('401 khi gọi API bảo vệ mà không có token', async () => {
  const srv = await startTestServer();
  try {
    for (const path of ['/api/cart', '/api/orders', '/api/admin/stats']) {
      const res = await fetch(`${srv.baseUrl}${path}`);
      assert.equal(res.status, 401);
      const body = await res.json();
      assert.equal(body.error.code, 'UNAUTHORIZED');
    }
  } finally {
    await srv.close();
  }
});

test('400 VALIDATION_ERROR khi body không hợp lệ qua zod (bao gồm thiếu chữ hoa / ký tự đặc biệt)', async () => {
  const srv = await startTestServer();
  try {
    const res = await fetch(`${srv.baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', password: '123', name: '' }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.error.code, 'VALIDATION_ERROR');
    assert.ok(Array.isArray(body.error.details) && body.error.details.length > 0);

    const weakPwRes = await fetch(`${srv.baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'newuser@example.com', password: 'password123', name: 'Test User' }),
    });
    assert.equal(weakPwRes.status, 400);
    const weakBody = await weakPwRes.json();
    assert.equal(weakBody.error.code, 'VALIDATION_ERROR');
    assert.ok(weakBody.error.details.some((d) => d.path === 'body.password'));
  } finally {
    await srv.close();
  }
});

test('requireActiveUser chặn tài khoản bị khoá (403 ACCOUNT_LOCKED) và requireRole chặn sai vai trò (403 FORBIDDEN)', async () => {
  const origFindById = usersRepository.findById;
  usersRepository.findById = async (id) => {
    if (id === 2) return { id: 2, role: 'customer', is_active: 1 };
    if (id === 4) return { id: 4, role: 'customer', is_active: 0 };
    return null;
  };

  const srv = await startTestServer();
  try {
    const customerToken = jwt.sign({ sub: '2', role: 'customer' }, process.env.JWT_SECRET, { expiresIn: '1h' });
    const lockedToken = jwt.sign({ sub: '4', role: 'customer' }, process.env.JWT_SECRET, { expiresIn: '1h' });

    const r1 = await fetch(`${srv.baseUrl}/api/admin/stats`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    assert.equal(r1.status, 403);
    assert.equal((await r1.json()).error.code, 'FORBIDDEN');

    const r2 = await fetch(`${srv.baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${lockedToken}` },
    });
    assert.equal(r2.status, 403);
    assert.equal((await r2.json()).error.code, 'ACCOUNT_LOCKED');
  } finally {
    usersRepository.findById = origFindById;
    await srv.close();
  }
});

test('requireRole middleware unit test cho phép đúng vai trò và từ chối sai vai trò', () => {
  const mw = requireRole('admin');
  let passed = false;
  mw({ user: { id: 1, role: 'admin' } }, {}, (err) => {
    assert.equal(err, undefined);
    passed = true;
  });
  assert.equal(passed, true);

  let capturedErr = null;
  mw({ user: { id: 2, role: 'customer' } }, {}, (err) => {
    capturedErr = err;
  });
  assert.equal(capturedErr?.status, 403);
  assert.equal(capturedErr?.code, 'FORBIDDEN');
});

test('Kiểm tra quyền sở hữu đơn hàng: Customer B không xem được đơn của Customer A (403 FORBIDDEN)', async () => {
  const origFindById = ordersRepository.findById;
  ordersRepository.findById = async (id) =>
    id === 10
      ? { id: 10, user_id: 2, order_code: 'SP-20261223-TEST', total_amount: 500000, items: [], status_logs: [] }
      : null;

  try {
    await assert.rejects(
      () => ordersService.getById({ id: 3, role: 'customer' }, 10),
      (err) => err.status === 403 && err.code === 'FORBIDDEN',
    );
    const adminView = await ordersService.getById({ id: 1, role: 'admin' }, 10);
    assert.equal(adminView.order_code, 'SP-20261223-TEST');
  } finally {
    ordersRepository.findById = origFindById;
  }
});

test('CartService chặn thêm vượt tồn kho hoặc sản phẩm hết hàng (409)', async () => {
  const origFindVariant = cartRepository.findVariant;
  const origFindCartRow = cartRepository.findCartRow;

  cartRepository.findCartRow = async () => null;
  cartRepository.findVariant = async () => ({
    id: 5,
    product_name: 'Áo Thun Dri-FIT',
    size: 'XL',
    color: 'Trắng',
    price: 490000,
    stock: 2,
    variant_active: 1,
    product_active: 1,
  });

  try {
    await assert.rejects(
      () => cartService.addItem(2, { variant_id: 5, quantity: 3 }),
      (err) => err.status === 409 && err.code === 'INSUFFICIENT_STOCK',
    );
  } finally {
    cartRepository.findVariant = origFindVariant;
    cartRepository.findCartRow = origFindCartRow;
  }
});
