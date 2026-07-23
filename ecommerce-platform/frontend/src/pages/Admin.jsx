import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { api, getErrorMessage, resolveImageUrl } from '../lib/api';

const Admin = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: 'Electronics',
    description: '',
    stock: ''
  });
  const [file, setFile] = useState(null);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchProducts();
    fetchMeta();
    fetchSummary();
  }, [navigate, user]);

  const fetchMeta = async () => {
    try {
      const response = await api.get('/api/meta');
      const nextCategories = response.data.categories || [];
      setCategories(nextCategories);

      if (nextCategories.length > 0) {
        setFormData((current) => ({
          ...current,
          category: current.category || nextCategories[0],
        }));
      }
    } catch (error) {
      console.error('Error fetching admin meta:', error);
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await api.get('/api/admin/summary');
      setSummary(response.data);
    } catch (error) {
      console.error('Error fetching dashboard summary:', error);
    }
  };

  const fetchProducts = async () => {
    setError('');
    try {
      const response = await api.get('/api/products', { params: { limit: 100, sort: 'newest' } });
      setProducts(response.data.items || []);
    } catch (error) {
      setError(getErrorMessage(error, 'Unable to load inventory right now.'));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const data = new FormData();
    Object.keys(formData).forEach(key => data.append(key, formData[key]));
    if (file) data.append('image', file);

    try {
      if (editingId) {
        await api.put(`/api/admin/products/${editingId}`, data);
      } else {
        await api.post('/api/admin/products', data);
      }
      setFormData({
        name: '',
        price: '',
        category: categories[0] || 'Electronics',
        description: '',
        stock: ''
      });
      setFile(null);
      setEditingId(null);
      await Promise.all([fetchProducts(), fetchSummary()]);
    } catch (error) {
      setError(getErrorMessage(error, 'Operation failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (productId) => {
    if (window.confirm('Delete this product?')) {
      try {
        setError('');
        await api.delete(`/api/admin/products/${productId}`);
        await Promise.all([fetchProducts(), fetchSummary()]);
      } catch (error) {
        setError(getErrorMessage(error, 'Unable to delete the product.'));
      }
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      price: product.price,
      category: product.category,
      description: product.description,
      stock: product.stock
    });
    setFile(null);
  };

  return (
    <div className="admin-page">
      <h1>Admin Dashboard</h1>
      {error && <div className="error-message">{error}</div>}
      {summary && (
        <div className="admin-summary-grid">
          <div className="summary-card"><strong>{summary.totalProducts}</strong> Products</div>
          <div className="summary-card"><strong>{summary.totalCustomers}</strong> Customers</div>
          <div className="summary-card"><strong>{summary.featuredProducts}</strong> Featured</div>
          <div className="summary-card"><strong>{summary.lowStockProducts}</strong> Low Stock</div>
        </div>
      )}
      
      <div className="admin-container">
        <section className="product-form-section">
          <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
          <form onSubmit={handleSubmit} className="admin-form">
            <div className="form-grid">
              <div className="form-group">
                <label>Name</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Price</label>
                <input type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                  {categories.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                  {categories.length === 0 && <option value="Electronics">Electronics</option>}
                </select>
              </div>
              <div className="form-group">
                <label>Stock</label>
                <input type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} required />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Product Image</label>
              <div className="file-upload">
                <Upload className="icon-sm" />
                <input type="file" onChange={e => setFile(e.target.files[0])} accept="image/*" />
              </div>
              {editingId && !file && (
                <img
                  src={resolveImageUrl(products.find((product) => product.id === editingId)?.imageUrl)}
                  alt="Current product"
                  className="admin-image-preview"
                />
              )}
              {file && <p>{file.name}</p>}
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary" disabled={submitting}>
                {editingId ? <Edit2 className="icon-sm" /> : <Plus className="icon-sm" />}
                {submitting ? 'Saving...' : editingId ? 'Update Product' : 'Add Product'}
              </button>
              {editingId && <button type="button" onClick={() => { setEditingId(null); setFile(null); setFormData({ name: '', price: '', category: categories[0] || 'Electronics', description: '', stock: '' }); }} className="btn-cancel">Cancel</button>}
            </div>
          </form>
        </section>

        <section className="product-list-section">
          <h2>Inventory ({products.length})</h2>
          {loading ? <div>Loading inventory...</div> : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(product => (
                    <tr key={product.id}>
                      <td>{product.name}</td>
                      <td>{product.category}</td>
                      <td>${product.price.toFixed(2)}</td>
                      <td>{product.stock}</td>
                      <td className="actions">
                        <button onClick={() => handleEdit(product)} className="btn-icon"><Edit2 className="icon-xs" /></button>
                        <button onClick={() => handleDelete(product.id)} className="btn-icon btn-delete"><Trash2 className="icon-xs" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Admin;
