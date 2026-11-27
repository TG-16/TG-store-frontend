import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import api from '../services/api';

export default function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const activeCategory = searchParams.get('category') || 'all';
  const activeSort = searchParams.get('sort') || 'newest';
  const urlSearch = searchParams.get('search') || '';
  const [searchInput, setSearchInput] = useState(urlSearch);

  useEffect(() => {
    api
      .get('/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .get('/products', {
          params: {
            category: activeCategory,
            search: searchInput.trim() || undefined,
            sort: activeSort
          }
        })
        .then(({ data }) => setProducts(data.products || []))
        .catch((err) => console.error('Failed to fetch catalog', err))
        .finally(() => setLoading(false));
    }, 180);

    return () => clearTimeout(timer);
  }, [activeCategory, activeSort, searchInput]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="fade-in-up">
      <div className="catalog-toolbar">
        <div className="search-wrap">
          <span className="material-symbols-outlined search-icon">search</span>
          <input
            type="text"
            className="input search-input"
            placeholder="Search paper flowers, cards, planes..."
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              updateParam('search', e.target.value);
            }}
          />
          {searchInput && (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search"
              onClick={() => {
                setSearchInput('');
                updateParam('search', '');
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
            </button>
          )}
        </div>

        <div className="chip-row" aria-label="Filter by category">
          <button
            type="button"
            className={`chip ${activeCategory === 'all' ? 'active' : ''}`}
            onClick={() => updateParam('category', 'all')}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`chip ${activeCategory === cat.slug ? 'active' : ''}`}
              onClick={() => updateParam('category', cat.slug)}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="catalog-subbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <span className="pulse-dot" style={{ backgroundColor: 'var(--primary)' }} />
            <span className="label-caps" style={{ color: 'var(--text-secondary)' }}>
              Showing {products.length} campus {products.length === 1 ? 'creation' : 'creations'}
            </span>
          </div>

          <select
            className="select sort-select"
            value={activeSort}
            aria-label="Sort products"
            onChange={(e) => updateParam('sort', e.target.value)}
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="product-grid">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="skeleton" style={{ height: 270 }} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="surface-card empty-state">
          <div className="empty-icon">
            <span className="material-symbols-outlined">search_off</span>
          </div>
          <h3 className="heading-sm">No matching creations found</h3>
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Try another search keyword or switch back to all categories.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSearchInput('');
              setSearchParams({});
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {/* Handcrafted Assurance Card */}
      <div
        className="surface-card"
        style={{
          marginTop: '1.5rem',
          padding: '1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.85rem',
          backgroundColor: 'var(--bg-surface-low)'
        }}
      >
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: '50%',
            backgroundColor: 'var(--secondary-soft)',
            color: 'var(--on-secondary-soft)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <span className="material-symbols-outlined">eco</span>
        </div>
        <div>
          <p style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem' }}>
            100% Handmade &amp; Campus Delivered
          </p>
          <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Folded by hand from textured craft stock with free delivery straight to campus dorms.
          </p>
        </div>
      </div>
    </div>
  );
}
