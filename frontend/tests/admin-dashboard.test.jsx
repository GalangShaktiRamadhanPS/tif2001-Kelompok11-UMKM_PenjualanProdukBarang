// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { api } from '../src/api.js';
import { AdminDialog } from '../src/App.jsx';

vi.mock('../src/api.js', () => ({
  api: vi.fn(),
  formatDate: (value) => value,
  formatRupiah: (value) => `Rp${value}`,
}));

const session = { token: 'admin-token', user: { name: 'Admin', role: 'admin' } };
const categories = ['Batik', 'Anyaman', 'Kerajinan Tangan', 'Aksesoris'];

function mockAdminData({ products = [], orders = [], lowStockProducts = 0 } = {}) {
  api.mockImplementation(async (path) => {
    if (path === '/admin/dashboard') {
      return { totalProducts: products.length, totalOrders: orders.length, totalRevenue: 0, lowStockProducts, latestOrders: orders.slice(0, 10) };
    }
    if (path.startsWith('/products?')) return { items: products, page: 1, limit: 50, total: products.length };
    if (path === '/admin/orders') return orders;
    return null;
  });
}

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe('admin dashboard', () => {
  it('displays low-stock counts and explicit empty states in dashboard tables', async () => {
    mockAdminData({ lowStockProducts: 2 });
    render(<AdminDialog session={session} categories={categories} onClose={vi.fn()} onChanged={vi.fn()} />);

    expect(await screen.findByText('Stok menipis')).toBeTruthy();
    expect(screen.getByText('Belum ada pesanan terbaru.')).toBeTruthy();

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Produk' }));
    expect(screen.getByText('Belum ada produk.')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Pesanan' }));
    expect(screen.getByText('Belum ada pesanan.')).toBeTruthy();
  });

  it('shows low-stock products and updates order status through the admin API', async () => {
    const product = { id: 8, name: 'Gelang Batik', category: 'Aksesoris', price: 25000, stock: 4 };
    const order = { id: 21, status: 'pending', total: 25000, createdAt: '2026-12-10', customerName: 'Pembeli', customerEmail: 'buyer@example.test' };
    let orderStatus = 'pending';
    api.mockImplementation(async (path) => {
      if (path === '/admin/dashboard') {
        return {
          totalProducts: 1,
          totalOrders: 1,
          totalRevenue: 25000,
          lowStockProducts: 1,
          latestOrders: [{ ...order, status: orderStatus }],
        };
      }
      if (path.startsWith('/products?')) return { items: [product], page: 1, limit: 50, total: 1 };
      if (path === '/admin/orders') return [{ ...order, status: orderStatus }];
      if (path === `/admin/orders/${order.id}/status`) {
        orderStatus = 'processing';
        return { id: order.id, status: orderStatus };
      }
      return null;
    });

    render(<AdminDialog session={session} categories={categories} onClose={vi.fn()} onChanged={vi.fn()} />);
    expect(await screen.findByText('Stok menipis')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Produk' }));
    expect(screen.getByText('4').className).toContain('stock-warning');
    await userEvent.click(screen.getByRole('button', { name: 'Pesanan' }));
    const statusSelect = screen.getByRole('combobox', { name: 'Ubah status pesanan 21' });
    await userEvent.selectOptions(statusSelect, 'processing');
    await waitFor(() => expect(statusSelect.value).toBe('processing'));
    expect(api).toHaveBeenCalledWith('/admin/orders/21/status', {
      method: 'PATCH',
      token: 'admin-token',
      body: { status: 'processing' },
    });
  });

  it('creates a product from the admin form', async () => {
    let products = [];
    api.mockImplementation(async (path, options) => {
      if (path === '/admin/dashboard') return { totalProducts: products.length, totalOrders: 0, totalRevenue: 0, lowStockProducts: 0, latestOrders: [] };
      if (path.startsWith('/products?')) return { items: products, page: 1, limit: 50, total: products.length };
      if (path === '/admin/orders') return [];
      if (path === '/products' && options?.method === 'POST') {
        products = [{ id: 1, ...options.body }];
        return products[0];
      }
      return null;
    });
    const onChanged = vi.fn();
    render(<AdminDialog session={session} categories={categories} onClose={vi.fn()} onChanged={onChanged} />);
    await screen.findByText('Stok menipis');
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Produk' }));
    await user.click(screen.getByRole('button', { name: /Produk baru/ }));
    await user.type(screen.getByLabelText('Nama produk'), 'Anyaman Uji');
    await user.type(screen.getByLabelText('Harga (Rp)'), '45000');
    await user.type(screen.getByLabelText('Stok'), '3');
    await user.click(screen.getByRole('button', { name: 'Simpan produk' }));

    await waitFor(() => expect(api).toHaveBeenCalledWith('/products', {
      method: 'POST',
      token: 'admin-token',
      body: {
        name: 'Anyaman Uji',
        description: '',
        category: 'Batik',
        price: 45000,
        stock: 3,
        imageUrl: '',
      },
    }));
    expect(onChanged).toHaveBeenCalledWith('Produk baru berhasil ditambahkan.');
    expect(await screen.findByText('Anyaman Uji')).toBeTruthy();
  });

  it('displays an API error instead of hiding the failed dashboard request', async () => {
    api.mockRejectedValue(new Error('Dashboard tidak tersedia.'));
    render(<AdminDialog session={session} categories={categories} onClose={vi.fn()} onChanged={vi.fn()} />);
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Dashboard tidak tersedia.');
  });
});
