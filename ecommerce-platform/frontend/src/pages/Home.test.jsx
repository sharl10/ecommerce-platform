import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, vi } from 'vitest';
import Home from './Home';
import { API_BASE_URL } from '../lib/api';
import { server } from '../test/msw/server';

const addToCart = vi.fn();

vi.mock('lucide-react', () => ({
  Search: () => <div data-testid="search-icon" />,
  ShoppingCart: () => <div data-testid="cart-icon" />,
  Filter: () => <div data-testid="filter-icon" />,
  ArrowUpDown: () => <div data-testid="sort-icon" />,
}));

vi.mock('../context/CartContext', () => ({
  useCart: () => ({
    addToCart,
    error: '',
  }),
}));

beforeEach(() => {
  vi.clearAllMocks();
});

test('renders products from the API and passes the selected product to cart actions', async () => {
  server.use(
    http.get(`${API_BASE_URL}/api/meta`, () =>
      HttpResponse.json({ categories: ['Electronics', 'Home'] }),
    ),
    http.get(`${API_BASE_URL}/api/products`, () =>
      HttpResponse.json({
        items: [
          {
            id: 'prod-4',
            name: 'Wireless Headphones Pro',
            description: 'Noise-cancelling headphones with rich sound.',
            price: 159,
            category: 'Electronics',
            imageUrl: '/uploads/headphones.png',
          },
        ],
        pagination: {
          page: 1,
          totalPages: 2,
        },
      }),
    ),
  );

  render(<Home />);

  expect(await screen.findByText('Wireless Headphones Pro')).toBeInTheDocument();
  expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
  expect(screen.getByRole('option', { name: 'Electronics' })).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: /add to cart/i }));
  expect(addToCart).toHaveBeenCalledWith('prod-4');
});

test('shows a friendly error message when products cannot be loaded', async () => {
  server.use(
    http.get(`${API_BASE_URL}/api/meta`, () =>
      HttpResponse.json({ categories: [] }),
    ),
    http.get(`${API_BASE_URL}/api/products`, () =>
      HttpResponse.json({ message: 'Backend unavailable' }, { status: 500 }),
    ),
  );

  render(<Home />);

  await waitFor(() => {
    expect(screen.getByText('Backend unavailable')).toBeInTheDocument();
  });
});
