import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { isVideoMedia, resolveImageUrl } from '../config/storeConfig';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import api, { getApiError } from '../services/api';
import { formatCurrency } from '../utils/format';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isCustomOrder, setIsCustomOrder] = useState(false);
  const [customMessage, setCustomMessage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get(`/products/${id}`)
      .then(({ data }) => {
        setProduct(data.product);
        setActiveImageIdx(0);
        setQuantity(1);
      })
      .catch((err) => setError(getApiError(err, 'Product not found.')))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    const mediaList = product?.images || [];
    const activeMedia = mediaList[activeImageIdx];
    if (activeMedia && isVideoMedia(activeMedia) && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  }, [activeImageIdx, product]);

  if (loading) {
    return (
      <div className="detail-layout">
        <div className="skeleton" style={{ aspectRatio: '4 / 5' }} />
        <div className="skeleton" style={{ height: 320 }} />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="surface-card empty-state">
        <div className="empty-icon">
          <span className="material-symbols-outlined">error_outline</span>
        </div>
        <h2 className="heading-md">{error || 'Product not found'}</h2>
        <Link to="/products" className="btn btn-secondary">Back to Catalog</Link>
      </div>
    );
  }

  const images = product.images?.length
    ? product.images
    : [{ id: 0, image_url: product.primary_image }];
  const currentImg = images[activeImageIdx] || images[0];
  const inStock = product.stock_quantity > 0;
  const lineTotal = Number(product.price) * quantity;

  const handleAddToCart = async () => {
    if (!inStock) return;
    if (isCustomOrder && !customMessage.trim()) {
      showToast('Please enter your custom name or message note', 'error');
      return;
    }

    setAdding(true);
    const res = await addItem({
      product_id: product.id,
      quantity,
      custom_message: isCustomOrder ? customMessage.trim() : ''
    });
    setAdding(false);

    if (res.requiresAuth) {
      showToast('Sign in to add items to your cart');
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }
    if (res.ok) {
      showToast(`Added ${quantity}x "${product.name}" to cart`);
    }
  };

  return (
    <div className="fade-in-up">
      <div style={{ marginBottom: '0.85rem' }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span>
          <span>Back</span>
        </button>
      </div>

      <div className="detail-layout">
        {/* Photo & Video Gallery / Carousel */}
        <div>
          <div className="gallery-main">
            {isVideoMedia(currentImg) ? (
              <video
                ref={videoRef}
                key={currentImg?.image_url}
                src={resolveImageUrl(currentImg?.image_url)}
                autoPlay
                muted
                loop
                controls
                playsInline
                preload="auto"
              />
            ) : (
              <img src={resolveImageUrl(currentImg?.image_url)} alt={product.name} />
            )}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className="gallery-nav prev"
                  aria-label="Previous media"
                  onClick={() => setActiveImageIdx((i) => (i - 1 + images.length) % images.length)}
                >
                  <span className="material-symbols-outlined">chevron_left</span>
                </button>
                <button
                  type="button"
                  className="gallery-nav next"
                  aria-label="Next media"
                  onClick={() => setActiveImageIdx((i) => (i + 1) % images.length)}
                >
                  <span className="material-symbols-outlined">chevron_right</span>
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="gallery-thumbs">
              {images.map((media, idx) => {
                const isVideo = isVideoMedia(media);
                return (
                  <button
                    key={media.id || idx}
                    type="button"
                    className={`gallery-thumb ${idx === activeImageIdx ? 'active' : ''}`}
                    onClick={() => setActiveImageIdx(idx)}
                  >
                    {isVideo ? (
                      <>
                        <video src={resolveImageUrl(media.image_url)} muted preload="metadata" />
                        <span className="thumb-video-icon">
                          <span className="material-symbols-outlined material-filled" style={{ fontSize: 22 }}>
                            play_circle
                          </span>
                        </span>
                      </>
                    ) : (
                      <img src={resolveImageUrl(media.image_url)} alt={`${product.name} view ${idx + 1}`} />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Info & Customization Stack */}
        <div className="detail-info-stack">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className="badge badge-sage">{product.category_name || 'Paper Art'}</span>
            <span className={`badge ${inStock ? 'badge-neutral' : 'badge-error'}`}>
              <span className={`stock-dot ${inStock ? '' : 'out'}`} />
              {inStock ? `In Stock (${product.stock_quantity} left)` : 'Out of Stock'}
            </span>
          </div>

          <div>
            <h1 className="heading-lg">{product.name}</h1>
            <p
              style={{
                margin: '0.5rem 0 0',
                fontSize: '1.5rem',
                fontWeight: 700,
                color: 'var(--primary)'
              }}
            >
              {formatCurrency(product.price)}
            </p>
          </div>

          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.65 }}>
            {product.description}
          </p>

          <div
            className="surface-card"
            style={{ padding: '0.85rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', backgroundColor: 'var(--bg-surface-low)' }}
          >
            <span className="material-symbols-outlined" style={{ color: 'var(--secondary)' }}>local_shipping</span>
            <div>
              <strong style={{ fontSize: '0.875rem', display: 'block' }}>Free campus delivery</strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Hand-delivered to your dorm block · Cash on delivery
              </span>
            </div>
          </div>

          {/* Custom Order Option */}
          {product.is_custom_orderable && (
            <div className="surface-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={isCustomOrder}
                  onChange={(e) => setIsCustomOrder(e.target.checked)}
                  style={{ width: 20, height: 20, marginTop: 2, accentColor: 'var(--primary)' }}
                />
                <div>
                  <span style={{ fontWeight: 700, fontSize: '0.92rem', display: 'block' }}>
                    Custom order? (Add name, color preference, or message)
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    We will confirm your exact customization details when we call.
                  </span>
                </div>
              </label>

              {isCustomOrder && (
                <div className="form-field">
                  <label className="form-label" htmlFor="custom-msg">
                    <span>Your Custom Message / Request</span>
                    <span>{customMessage.length} / 300</span>
                  </label>
                  <textarea
                    id="custom-msg"
                    className="textarea"
                    maxLength={300}
                    placeholder="e.g. Write 'For Selam, Happy Anniversary!' in deep crimson paper..."
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                  />
                </div>
              )}
            </div>
          )}

          {/* Quantity Selector */}
          <div className="surface-card" style={{ padding: '0.85rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <strong style={{ fontSize: '0.92rem', display: 'block' }}>Quantity</strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Handcrafted in small batches
              </span>
            </div>
            <div className="qty-stepper">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1 || !inStock}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>remove</span>
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={!inStock || quantity >= product.stock_quantity}
                onClick={() => setQuantity((q) => Math.min(product.stock_quantity, q + 1))}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
              </button>
            </div>
          </div>

          {/* Sticky Mobile / Inline Desktop CTA */}
          <div className="sticky-add-bar">
            <div className="sticky-add-inner">
              <div>
                <span className="label-caps" style={{ color: 'var(--text-muted)', display: 'block' }}>
                  Total Amount
                </span>
                <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)' }}>
                  {formatCurrency(lineTotal)}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                style={{ minWidth: 190, flex: '0 1 240px' }}
                disabled={!inStock || adding}
                onClick={handleAddToCart}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>shopping_bag</span>
                <span>{inStock ? (adding ? 'Adding...' : 'Add to Cart') : 'Out of Stock'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
