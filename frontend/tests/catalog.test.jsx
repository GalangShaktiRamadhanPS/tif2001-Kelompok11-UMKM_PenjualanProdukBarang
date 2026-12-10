// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { api } from '../src/api.js';
import App from '../src/App.jsx';

vi.mock('../src/api.js', () => ({
  api: vi.fn(),
  formatDate: (value) => value,
  formatRupiah: (value) => `Rp${value}`,
}));

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
  vi.clearAllMocks();
});

afterEach(cleanup);

describe('product catalog', () => {
  it('loads categories and products, searches, filters, and clears an empty result', async () => {
    const products = [
      { id: 1, name: 'Batik Kediri', description: 'Motif lokal', category: 'Batik', price: 150000, stock: 5 },
      { id: 2, name: 'Tas Anyaman', description: 'Anyaman bambu', category: 'Anyaman', price: 85000, stock: 4 },
    ];
    api.mockImplementation(async (path) => {
      if (path === '/categories') return ['Batik', 'Anyaman'];
      const query = new URLSearchParams(path.split('?')[1]);
      const items = products.filter((product) => (
        (!query.has('search') || product.name.toLowerCase().includes(query.get('search').toLowerCase()))
        && (!query.has('category') || product.category === query.get('category'))
      ));
      return { items, page: 1, limit: 50, total: items.length };
    });

    render(<App />);
    expect(await screen.findByText('Batik Kediri')).toBeTruthy();
    expect(screen.getByText('Tas Anyaman')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Batik' })).toBeTruthy();

    const user = userEvent.setup();
    await user.type(screen.getByRole('textbox', { name: 'Cari produk' }), 'Batik');
    await waitFor(() => expect(api).toHaveBeenCalledWith('/products?limit=50&search=Batik'));
    expect(await screen.findByText('Batik Kediri')).toBeTruthy();
    expect(screen.queryByText('Tas Anyaman')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Anyaman' }));
    await waitFor(() => expect(api).toHaveBeenCalledWith('/products?limit=50&search=Batik&category=Anyaman'));
    expect(await screen.findByText('Karyanya belum ditemukan.')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Hapus filter' }));
    expect(await screen.findByText('Tas Anyaman')).toBeTruthy();
  });

  it('shows a loading state then reports catalog API errors with a retry action', async () => {
    let rejectCatalog;
    let firstCatalogRequest = true;
    api.mockImplementation((path) => {
      if (path === '/categories') return Promise.resolve(['Batik']);
      if (firstCatalogRequest) {
        firstCatalogRequest = false;
        return new Promise((_resolve, reject) => { rejectCatalog = reject; });
      }
      return Promise.reject(new Error('API sedang tidak tersedia.'));
    });

    render(<App />);
    expect(screen.getByText('Sedang menyiapkan karya terbaik untukmu...')).toBeTruthy();
    await waitFor(() => expect(rejectCatalog).toBeTypeOf('function'));
    rejectCatalog(new Error('API sedang tidak tersedia.'));
    expect(await screen.findByText('API sedang tidak tersedia.')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: /Coba lagi/ }));
    expect(await screen.findByText('API sedang tidak tersedia.')).toBeTruthy();
    expect(api).toHaveBeenCalledTimes(4);
  });

  it('does not show the admin dashboard link to a customer session', async () => {
    localStorage.setItem('localkarya-session', JSON.stringify({
      token: 'customer-token',
      user: { name: 'Pembeli', role: 'customer' },
    }));
    api.mockImplementation(async (path) => {
      if (path === '/categories') return ['Batik'];
      return { items: [], page: 1, limit: 50, total: 0 };
    });

    render(<App />);
    expect(await screen.findByText('Karyanya belum ditemukan.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Dashboard' })).toBeNull();
  });
});
