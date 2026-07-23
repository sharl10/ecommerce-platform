import React, { createContext, useCallback, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { api, getErrorMessage } from '../lib/api';

const CartContext = createContext();
const EMPTY_CART = { items: [], summary: { itemsCount: 0, subtotal: 0, shipping: 0, total: 0 } };

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();

  const fetchCart = useCallback(async () => {
    if (!user) return EMPTY_CART;

    setLoading(true);
    setError('');
    try {
      const response = await api.get('/api/cart');
      setCart(response.data);
      return response.data;
    } catch (error) {
      const message = getErrorMessage(error, 'Unable to load your cart right now.');
      setError(message);
      return EMPTY_CART;
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      setCart(EMPTY_CART);
      setError('');
    }
  }, [fetchCart, user]);

  const addToCart = async (productId, quantity = 1) => {
    if (!user) {
      setError('Please login to add items to your cart.');
      return null;
    }

    setError('');
    try {
      const response = await api.post('/api/cart/items', { productId, quantity });
      setCart(response.data);
      return response.data;
    } catch (error) {
      setError(getErrorMessage(error, 'Unable to add the item to your cart.'));
      return null;
    }
  };

  const updateCartItem = async (itemId, quantity) => {
    setError('');
    try {
      const response = await api.patch(`/api/cart/items/${itemId}`, { quantity });
      setCart(response.data);
      return response.data;
    } catch (error) {
      setError(getErrorMessage(error, 'Unable to update the cart item.'));
      return null;
    }
  };

  const removeFromCart = async (itemId) => {
    setError('');
    try {
      const response = await api.delete(`/api/cart/items/${itemId}`);
      setCart(response.data);
      return response.data;
    } catch (error) {
      setError(getErrorMessage(error, 'Unable to remove the item from your cart.'));
      return null;
    }
  };

  const clearCart = async () => {
    setError('');
    try {
      const response = await api.delete('/api/cart/items');
      setCart(response.data);
      return response.data;
    } catch (error) {
      setError(getErrorMessage(error, 'Unable to clear your cart.'));
      return null;
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        error,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
