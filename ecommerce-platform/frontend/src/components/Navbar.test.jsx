import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import Navbar from './Navbar';
import { expect, test, vi } from 'vitest';

// Mock lucide-react to avoid issues with SVG components in tests
vi.mock('lucide-react', () => ({
  ShoppingCart: () => <div data-testid="cart-icon" />,
  User: () => <div data-testid="user-icon" />,
  LogOut: () => <div data-testid="logout-icon" />,
  Package: () => <div data-testid="package-icon" />,
  ShieldCheck: () => <div data-testid="admin-icon" />,
}));

test('Navbar renders brand name and login link when not authenticated', () => {
  render(
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Navbar />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );

  expect(screen.getByText(/E-Shop/i)).toBeInTheDocument();
  expect(screen.getByText(/Login/i)).toBeInTheDocument();
  expect(screen.getByText(/Register/i)).toBeInTheDocument();
});
