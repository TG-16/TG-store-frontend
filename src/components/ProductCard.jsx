import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { isVideoMedia, resolveImageUrl } from '../config/storeConfig';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/format';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [justAdded, setJustAdded] = useState(false);
  const btnRef = useRef(null);

  const inStock = product.stock_quantity > 0;

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!inStock) return;
    const res = await addItem({ product_id: product.id, quantity: 1 });
    if (res.requiresAuth) {
      showToast('Sign in to save items to your cart');
      navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    if (res.ok) {
      setJustAdded(true);
      showToast(`Added "${product.name}" to cart`);
      if (btnRef.current?.animate) {
        btnRef.current.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }],
          { duration: 260, easing: 'ease-out' }
        );
      }
      setTimeout(() => setJustAdded(false), 1200);
    }
  };

  return (
    <Link to={`/products/${product.id}`} className="product-card fade-in-up">
      <div className="product-thumb-wrap">
        {isVideoMedia(product.primary_image) || product.primary_media_type === 'video' ? (
          <video
            src={resolveImageUrl(product.primary_image)}
            muted
            playsInline
            preload="metadata"
          />
        ) : (
          <img
            src={resolveImageUrl(product.primary_image)}
            alt={product.name}
            loading="lazy"
          />
        )}

        <div className="thumb-badge-top">
          {product.is_custom_orderable ? (
            <span className="badge badge-kraft">Customizable</span>
          ) : product.is_featured ? (
            <span className="badge badge-sage">Popular</span>
          ) : null}
        </div>

        {product.has_video && (
          <span className="thumb-badge-video" title="Includes video preview">
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>videocam</span>
          </span>
        )}

        <span className="thumb-badge-stock">
          <span className={`stock-dot ${inStock ? '' : 'out'}`} />
          {inStock ? 'In Stock' : 'Out of Stock'}
        </span>
      </div>

      <span className="product-card-cat">{product.category_name || 'Paper Art'}</span>
      <h3 className="product-card-title">{product.name}</h3>

      <div className="product-card-footer">
        <span className="product-price">{formatCurrency(product.price)}</span>
        <button
          ref={btnRef}
          type="button"
          className={`quick-add-btn ${justAdded ? 'added' : ''}`}
          disabled={!inStock}
          onClick={handleQuickAdd}
          aria-label={`Add ${product.name} to cart`}
          title={inStock ? 'Add to Cart' : 'Out of Stock'}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
            {justAdded ? 'check' : 'add'}
          </span>
        </button>
      </div>
    </Link>
  );
}
