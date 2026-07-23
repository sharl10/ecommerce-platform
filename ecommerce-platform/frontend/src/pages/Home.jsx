import React, { useCallback, useState, useEffect } from 'react';
import { Search, ShoppingCart, Filter, ArrowUpDown } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { api, getErrorMessage, resolveImageUrl } from '../lib/api';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { addToCart, error: cartError } = useCart();

  const sortOptions = [
    { value: 'featured', label: 'Featured' },
    { value: 'newest', label: 'Newest' },
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
    { value: 'rating_desc', label: 'Top Rated' },
    { value: 'name_asc', label: 'Name: A to Z' },
  ];

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const response = await api.get('/api/meta');
        setCategories(response.data.categories || []);
      } catch (error) {
        console.error('Error fetching meta:', error);
      }
    };

    fetchMeta();
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/api/products', {
        params: { search, category, sort, page, limit: 8 }
      });
      setProducts(response.data.items || []);
      setTotalPages(response.data.pagination?.totalPages || 1);
    } catch (error) {
      setError(getErrorMessage(error, 'Unable to load products right now.'));
    } finally {
      setLoading(false);
    }
  }, [category, page, search, sort]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <div className="home-page">
      <header className="page-header">
        <h1>Our Products</h1>
        {error && <div className="error-message">{error}</div>}
        {!error && cartError && <div className="error-message">{cartError}</div>}
        <div className="filters-container">
          <div className="search-box">
            <Search className="icon-sm" />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          
          <div className="filter-group">
            <Filter className="icon-sm" />
            <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
              <option value="">All Categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <ArrowUpDown className="icon-sm" />
            <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {loading ? (
        <div className="loading">Loading products...</div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <h2>No products found</h2>
          <p>Try changing the search term or filters.</p>
        </div>
      ) : (
        <>
          <div className="product-grid">
            {products.map(product => (
              <div key={product.id} className="product-card">
                <div className="product-image">
                  <img src={resolveImageUrl(product.imageUrl)} alt={product.name} />
                </div>
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <p className="category">{product.category}</p>
                  <p className="description">{product.description}</p>
                  <div className="product-footer">
                    <span className="price">${product.price.toFixed(2)}</span>
                    <button 
                      className="btn-add-cart"
                      onClick={() => addToCart(product.id)}
                    >
                      <ShoppingCart className="icon-xs" />
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button 
                disabled={page === 1} 
                onClick={() => setPage(p => p - 1)}
                className="btn-page"
              >
                Previous
              </button>
              <span className="page-info">Page {page} of {totalPages}</span>
              <button 
                disabled={page === totalPages} 
                onClick={() => setPage(p => p + 1)}
                className="btn-page"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Home;
