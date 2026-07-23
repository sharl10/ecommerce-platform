import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Package, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="logo">
          <Package className="icon" />
          <span>E-Shop</span>
        </Link>

        <div className="nav-links">
          <Link to="/" className="nav-link">Products</Link>
          {user ? (
            <>
              {user.role === 'admin' && (
                <Link to="/admin" className="nav-link admin-link">
                  <ShieldCheck className="icon-sm" />
                  Admin
                </Link>
              )}
              <Link to="/cart" className="nav-link cart-link">
                <ShoppingCart className="icon-sm" />
                <span>Cart</span>
                {cart.summary.itemsCount > 0 && <span className="badge">{cart.summary.itemsCount}</span>}
              </Link>
              <div className="user-menu">
                <User className="icon-sm" />
                <span>{user.name}</span>
                <button onClick={handleLogout} className="btn-logout">
                  <LogOut className="icon-sm" />
                </button>
              </div>
            </>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="btn-login">Login</Link>
              <Link to="/register" className="btn-register">Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
