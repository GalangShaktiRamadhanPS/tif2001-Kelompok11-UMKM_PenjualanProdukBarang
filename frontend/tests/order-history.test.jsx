// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { api } from '../src/api.js';
import { CartPage, OrdersPage } from '../src/App.jsx';

vi.mock('../src/api.js', () => ({
  api: vi.fn(),
  formatDate: (value) => `Tanggal ${value}`,
  formatRupiah: (value) => `Rp${value}`,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('purchase history', () => {
  const session = { token: 'test-token', user: { name: 'Pembeli', role: 'customer' } };

  it('groups pending, processing, and shipped orders under Menunggu', async () => {
    api.mockResolvedValue([
      { id: 17, status: 'pending', total: 40000, createdAt: '2026-12-07', items: [{ name: 'Gelang Batik', price: 15000, quantity: 2 }, { name: 'Kartu Ucapan', price: 10000, quantity: 1 }] },
      { id: 18, status: 'processing', total: 50000, createdAt: '2026-12-06', items: [{ name: 'Anyaman Bambu', price: 50000, quantity: 1 }] },
      { id: 19, status: 'shipped', total: 60000, createdAt: '2026-12-05', items: [{ name: 'Kain Batik', price: 60000, quantity: 1 }] },
      { id: 20, status: 'cancelled', total: 70000, createdAt: '2026-12-04', items: [{ name: 'Tas', price: 70000, quantity: 1 }] },
      { id: 21, status: 'completed', total: 80000, createdAt: '2026-12-03', items: [{ name: 'Selendang', price: 80000, quantity: 1 }] },
    ]);

    render(<OrdersPage session={session} onLogin={vi.fn()} />);

    expect(await screen.findByText('Pesanan #0017')).toBeTruthy();
    expect(screen.getByText('Pesanan #0018')).toBeTruthy();
    expect(screen.getByText('Pesanan #0019')).toBeTruthy();
    expect(screen.queryByText('Pesanan #0020')).toBeNull();
    expect(screen.queryByText('Pesanan #0021')).toBeNull();
    expect(screen.getByText('Gelang Batik × 2')).toBeTruthy();
    expect(screen.getByText('Tanggal 2026-12-07')).toBeTruthy();
    expect(screen.getByText('Rp30000')).toBeTruthy();
    expect(screen.getByText('Rp10000')).toBeTruthy();
    expect(screen.getByText('Rp40000')).toBeTruthy();

    await userEvent.click(screen.getByRole('button', { name: /^Batal 1$/ }));
    expect(screen.getByText('Pesanan #0020')).toBeTruthy();
    expect(screen.queryByText('Pesanan #0017')).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: /^Selesai 1$/ }));
    expect(screen.getByText('Pesanan #0021')).toBeTruthy();
    expect(screen.queryByText('Pesanan #0020')).toBeNull();
  });

  it('explains when the customer has not purchased anything yet', async () => {
    api.mockResolvedValue([]);

    render(<OrdersPage session={session} onLogin={vi.fn()} />);

    expect(await screen.findByText(/Belum ada pesanan dengan status menunggu/)).toBeTruthy();
  });

  it('confirms cancellation and moves the order to the Batal filter', async () => {
    api.mockResolvedValueOnce([{
      id: 27,
      status: 'pending',
      total: 25000,
      createdAt: '2026-12-07',
      items: [{ name: 'Gelang Batik', price: 25000, quantity: 1 }],
    }]);
    api.mockResolvedValueOnce({ id: 27, status: 'cancelled' });

    render(<OrdersPage session={session} onLogin={vi.fn()} />);
    const user = userEvent.setup();
    await screen.findByText('Pesanan #0027');
    await user.click(screen.getByRole('button', { name: 'Batalkan pesanan' }));

    expect(screen.getByText('Yakin ingin membatalkan pesanan ini?')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Ya, batalkan' }));

    expect(await screen.findByText('Pesanan #0027 berhasil dibatalkan.')).toBeTruthy();
    expect(screen.getByText('Pesanan #0027')).toBeTruthy();
    expect(screen.getByText('Dibatalkan')).toBeTruthy();
    expect(api).toHaveBeenLastCalledWith('/orders/27/cancel', { method: 'PATCH', token: 'test-token' });
  });

  it('shows the cart as a regular page rather than a floating dialog', () => {
    render(<CartPage
      cart={[{ id: 4, name: 'Gelang Batik', category: 'Aksesoris', price: 25000, stock: 5, quantity: 2 }]}
      onUpdate={vi.fn()}
      onCheckout={vi.fn()}
    />);

    expect(screen.getByRole('main')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('Keranjang karyamu.')).toBeTruthy();
    expect(screen.getAllByText('Rp50000')).toHaveLength(2);
  });
});
