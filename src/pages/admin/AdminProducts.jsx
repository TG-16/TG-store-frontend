import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { isVideoMedia, resolveImageUrl } from '../../config/storeConfig';
import { useToast } from '../../context/ToastContext';
import api, { getApiError } from '../../services/api';
import { formatCurrency } from '../../utils/format';

export default function AdminProducts() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, prodRes] = await Promise.all([
        api.get('/admin/categories'),
        api.get('/admin/products', {
          params: { category: activeCat, search: search.trim() || undefined }
        })
      ]);
      setCategories(catRes.data.categories || []);
      setProducts(prodRes.data.products || []);
    } catch (err) {
      showToast(getApiError(err, 'Failed to load products'), 'error');
    } finally {
      setLoading(false);
    }
  }, [activeCat, search, showToast]);

  useEffect(() => {
    const t = setTimeout(loadAll, 150);
    return () => clearTimeout(t);
  }, [loadAll]);

  const handleToggleActive = async (product) => {
    try {
      const { data } = await api.put(`/admin/products/${product.id}`, {
        is_active: !product.is_active
      });
      setProducts((prev) => prev.map((p) => (p.id === product.id ? data.product : p)));
      showToast(data.product.is_active ? 'Product visible in store' : 'Product hidden from store');
    } catch (err) {
      showToast(getApiError(err, 'Could not toggle status'), 'error');
    }
  };

  const handleStockStep = async (product, delta) => {
    const nextStock = Math.max(0, Number(product.stock_quantity) + delta);
    try {
      const { data } = await api.put(`/admin/products/${product.id}`, {
        stock_quantity: nextStock
      });
      setProducts((prev) => prev.map((p) => (p.id === product.id ? data.product : p)));
    } catch (err) {
      showToast(getApiError(err, 'Could not update stock'), 'error');
    }
  };

  const handleSoftDelete = async (product) => {
    if (!window.confirm(`Remove "${product.name}" from catalog? Past orders will remain intact.`)) {
      return;
    }
    try {
      await api.delete(`/admin/products/${product.id}`);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      showToast('Product removed');
    } catch (err) {
      showToast(getApiError(err, 'Could not delete product'), 'error');
    }
  };

  const warehouseValue = products.reduce(
    (sum, p) => sum + (p.is_active ? Number(p.price) * Number(p.stock_quantity) : 0),
    0
  );

  return (
    <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="surface-card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
        <div>
          <h1 className="heading-lg">Catalog Hub</h1>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--primary)' }}>{products.filter((p) => p.is_active).length}</strong> active items · Warehouse asset value: <strong>{formatCurrency(warehouseValue)}</strong>
          </span>
        </div>
        <Link to="/admin/products/new" className="btn btn-primary-deep">
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
          <span>New Item</span>
        </Link>
      </div>

      <div className="search-wrap">
        <span className="material-symbols-outlined search-icon">search</span>
        <input
          type="text"
          className="input search-input"
          placeholder="Search crafted pieces..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="chip-row">
        <button
          type="button"
          className={`chip ${activeCat === 'all' ? 'active' : ''}`}
          onClick={() => setActiveCat('all')}
        >
          All ({products.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`chip ${activeCat === cat.slug ? 'active' : ''}`}
            onClick={() => setActiveCat(cat.slug)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="admin-cards-grid">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="skeleton" style={{ height: 170 }} />
          ))}
        </div>
      ) : (
        <div className="admin-cards-grid">
          {products.map((product) => (
            <article key={product.id} className="surface-card" style={{ padding: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <div style={{ position: 'relative', width: 78, height: 78, borderRadius: 'var(--radius-md)', overflow: 'hidden', flexShrink: 0, backgroundColor: 'var(--bg-surface-low)' }}>
                  {isVideoMedia(product.primary_image) || product.primary_media_type === 'video' ? (
                    <video
                      src={resolveImageUrl(product.primary_image)}
                      muted
                      playsInline
                      preload="metadata"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <img
                      src={resolveImageUrl(product.primary_image)}
                      alt={product.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  )}
                  {product.stock_quantity === 0 ? (
                    <span className="badge badge-error" style={{ position: 'absolute', top: 4, left: 4 }}>OUT</span>
                  ) : product.stock_quantity <= 5 ? (
                    <span className="badge badge-primary" style={{ position: 'absolute', top: 4, left: 4 }}>LOW</span>
                  ) : null}
                  {product.has_video && (
                    <span
                      className="material-symbols-outlined"
                      title="Has video"
                      style={{ position: 'absolute', bottom: 4, right: 4, fontSize: 15, color: '#fff', backgroundColor: 'rgba(20,17,15,0.65)', borderRadius: '50%', padding: 3 }}
                    >
                      videocam
                    </span>
                  )}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <div style={{ minWidth: 0 }}>
                      <span className="label-caps" style={{ color: 'var(--secondary)' }}>
                        {product.category_name || 'Uncategorized'}
                      </span>
                      <h3 className="heading-sm" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {product.name}
                      </h3>
                    </div>

                    <label className="switch" title={product.is_active ? 'Visible in store' : 'Hidden'}>
                      <input
                        type="checkbox"
                        checked={product.is_active}
                        onChange={() => handleToggleActive(product)}
                      />
                      <span className="switch-track" />
                    </label>
                  </div>

                  <div style={{ fontWeight: 700, color: 'var(--primary)', marginTop: 2 }}>
                    {formatCurrency(product.price)}
                  </div>

                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: 4 }}>
                    {product.is_custom_orderable && <span className="badge badge-sage">Custom Orderable</span>}
                    {product.stock_quantity <= 5 && product.stock_quantity > 0 && (
                      <span className="badge badge-error">{product.stock_quantity} units left</span>
                    )}
                    {product.stock_quantity === 0 && <span className="badge badge-neutral">Out of Stock</span>}
                  </div>
                </div>
              </div>

              <div style={{ backgroundColor: 'var(--bg-surface-low)', padding: '0.5rem 0.7rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Stock</span>
                  <div className="qty-stepper" style={{ transform: 'scale(0.9)', transformOrigin: 'left' }}>
                    <button type="button" onClick={() => handleStockStep(product, -1)}>
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>remove</span>
                    </button>
                    <span>{product.stock_quantity}</span>
                    <button type="button" onClick={() => handleStockStep(product, 1)}>
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span>
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.35rem' }}>
                  <Link to={`/admin/products/${product.id}/edit`} className="btn btn-ghost btn-sm">
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>edit</span>
                    <span>Edit</span>
                  </Link>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--error)' }}
                    onClick={() => handleSoftDelete(product)}
                    aria-label={`Delete ${product.name}`}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 17 }}>delete</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
