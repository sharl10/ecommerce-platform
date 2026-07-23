import React from 'react';
import { Trash2, ShoppingBag, ArrowRight, Minus, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { resolveImageUrl } from '../lib/api';

const Cart = () => {
  const { cart, loading, error, updateCartItem, removeFromCart, clearCart } = useCart();

  if (loading) {
    return <div className="loading">Loading your cart...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  if (cart.items.length === 0) {
    return (
      <div className="empty-cart">
        <ShoppingBag className="icon-lg" />
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added anything yet.</p>
        <Link to="/" className="btn-primary">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1>Shopping Cart</h1>
      <div className="cart-container">
        <div className="cart-items">
          {cart.items.map(item => (
            <div key={item.id} className="cart-item">
              <img src={resolveImageUrl(item.product.imageUrl)} alt={item.product.name} />
              <div className="item-details">
                <h3>{item.product.name}</h3>
                <p className="price">${item.product.price.toFixed(2)}</p>
              </div>
              <div className="item-quantity">
                <button
                  type="button"
                  className="btn-icon"
                  aria-label={`Decrease quantity for ${item.product.name}`}
                  onClick={() => updateCartItem(item.id, Math.max(1, item.quantity - 1))}
                >
                  <Minus className="icon-xs" />
                </button>
                <span>Qty: {item.quantity}</span>
                <button
                  type="button"
                  className="btn-icon"
                  aria-label={`Increase quantity for ${item.product.name}`}
                  onClick={() => updateCartItem(item.id, item.quantity + 1)}
                >
                  <Plus className="icon-xs" />
                </button>
              </div>
              <div className="item-total">
                <span>${(item.product.price * item.quantity).toFixed(2)}</span>
              </div>
              <button
                onClick={() => removeFromCart(item.id)}
                className="btn-remove"
                aria-label={`Remove ${item.product.name} from cart`}
              >
                <Trash2 className="icon-sm" />
              </button>
            </div>
          ))}
          <button onClick={clearCart} className="btn-clear">Clear Cart</button>
        </div>
        
        <div className="cart-summary">
          <h2>Summary</h2>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>${cart.summary.subtotal.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>${cart.summary.shipping.toFixed(2)}</span>
          </div>
          <div className="summary-total">
            <span>Total</span>
            <span>${cart.summary.total.toFixed(2)}</span>
          </div>
          <button className="btn-checkout">
            Checkout
            <ArrowRight className="icon-sm" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
