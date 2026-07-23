import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, vi } from 'vitest';
import Cart from './Cart';

const updateCartItem = vi.fn();
const removeFromCart = vi.fn();
const clearCart = vi.fn();

vi.mock('lucide-react', () => ({
  Trash2: () => <div data-testid="trash-icon" />,
  ShoppingBag: () => <div data-testid="bag-icon" />,
  ArrowRight: () => <div data-testid="arrow-icon" />,
  Minus: () => <div data-testid="minus-icon" />,
  Plus: () => <div data-testid="plus-icon" />,
}));

vi.mock('../context/CartContext', () => ({
  useCart: () => ({
    loading: false,
    error: '',
    updateCartItem,
    removeFromCart,
    clearCart,
    cart: {
      items: [
        {
          id: 'cart-1',
          productId: 'prod-4',
          quantity: 2,
          product: {
            id: 'prod-4',
            name: 'Wireless Headphones Pro',
            price: 159,
            imageUrl: '/uploads/headphones.png',
          },
        },
      ],
      summary: {
        itemsCount: 2,
        subtotal: 318,
        shipping: 0,
        total: 318,
      },
    },
  }),
}));

beforeEach(() => {
  vi.clearAllMocks();
});

test('renders cart totals and quantity actions for cart items', async () => {
  render(
    <MemoryRouter>
      <Cart />
    </MemoryRouter>,
  );

  expect(screen.getByText('Wireless Headphones Pro')).toBeInTheDocument();
  expect(screen.getAllByText('$318.00')).toHaveLength(3);

  await userEvent.click(screen.getByRole('button', { name: /increase quantity/i }));
  expect(updateCartItem).toHaveBeenCalledWith('cart-1', 3);

  await userEvent.click(screen.getByRole('button', { name: /decrease quantity/i }));
  expect(updateCartItem).toHaveBeenCalledWith('cart-1', 1);

  await userEvent.click(screen.getByRole('button', { name: /remove wireless headphones pro from cart/i }));
  expect(removeFromCart).toHaveBeenCalledWith('cart-1');

  await userEvent.click(screen.getByRole('button', { name: /clear cart/i }));
  expect(clearCart).toHaveBeenCalled();
});
