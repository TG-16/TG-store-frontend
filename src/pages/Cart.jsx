import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { resolveImageUrl } from '../config/storeConfig';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import api, { getApiError } from '../services/api';
import { formatCurrency } from '../utils/format';

export default function Cart() {
  const { user } = useAuth();
  const { items, subtotal, loading, updateItemQuantity, removeItem, clearAll } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [validatingPromo, setValidatingPromo] = useState(false);
  const [eligiblePromos, setEligiblePromos] = useState([]);

  useEffect(() => {
    if (!user) {
      setEligiblePromos([]);
      return;
    }
    let active = true;
    api.get('/promo/eligible')
      .then(({ data }) => {
        if (active) setEligiblePromos(data.promos || []);
      })
      .catch(() => {
        if (active) setEligiblePromos([]);
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (!user) {
    return (
      <div className="surface-card empty-state fade-in-up" style={{ maxWidth: 480, margin: '2rem auto' }}>
        <div className="empty-icon">
          <span className="material-symbols-outlined">shopping_bag</span>
        </div>
        <h1 className="heading-md">Sign in to view your saved cart</h1>
        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Your cart is stored securely on your account so you never lose items across devices or logins.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
          <Link to="/login?redirect=/cart" className="btn btn-primary">Sign In</Link>
          <Link to="/register?redirect=/cart" className="btn btn-secondary">Create Account</Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="two-col-split">
        <div className="skeleton" style={{ height: 220 }} />
        <div className="skeleton" style={{ height: 220 }} />
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="surface-card empty-state fade-in-up" style={{ maxWidth: 480, margin: '2rem auto' }}>
        <div className="empty-icon">
          <span className="material-symbols-outlined">shopping_bag</span>
        </div>
        <h1 className="heading-md">Your cart is empty</h1>
        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Explore handmade paper flowers, origami planes, and Valentine&apos;s gift boxes.
        </p>
        <Link to="/products" className="btn btn-primary">Browse Catalog</Link>
      </div>
    );
  }

  const applyPromoCode = async (rawCode) => {
    const cleanCode = String(rawCode || '').trim().toUpperCase();
    setPromoError('');
    if (!cleanCode) return;
    setValidatingPromo(true);
    try {
      const { data } = await api.post('/promo/validate', {
        code: cleanCode,
        subtotal
      });
      setPromoInput(data.promo.code);
      setAppliedPromo({
        code: data.promo.code,
        discount_type: data.promo.discount_type,
        discount_value: data.promo.discount_value,
        max_discount_amount: data.promo.max_discount_amount ?? null,
        min_order_amount: data.promo.min_order_amount || 0,
        discount_amount: data.discount_amount
      });
      showToast(`Promo ${data.promo.code} applied!`);
    } catch (err) {
      setAppliedPromo(null);
      setPromoError(getApiError(err, 'Invalid promo code.'));
    } finally {
      setValidatingPromo(false);
    }
  };

  const handleApplyPromo = (e) => {
    e.preventDefault();
    applyPromoCode(promoInput);
  };

  // Recompute discount dynamically if cart subtotal changes
  let discountAmount = 0;
  let minOrderShortfall = 0;
  if (appliedPromo) {
    const minReq = Number(appliedPromo.min_order_amount || 0);
    if (subtotal < minReq) {
      minOrderShortfall = minReq;
    } else {
      discountAmount = appliedPromo.discount_type === 'percentage'
        ? Number(((subtotal * appliedPromo.discount_value) / 100).toFixed(2))
        : Number(appliedPromo.discount_value);
      if (appliedPromo.max_discount_amount !== null && appliedPromo.max_discount_amount !== undefined) {
        discountAmount = Math.min(discountAmount, Number(appliedPromo.max_discount_amount));
      }
      discountAmount = Math.min(subtotal, Math.max(0, discountAmount));
    }
  }
  const totalPayable = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));

  return (
    <div className="fade-in-up">
      <div className="section-head" style={{ marginTop: 0 }}>
        <h1 className="heading-lg">Your Cart</h1>
        <button type="button" className="btn btn-ghost btn-sm" onClick={clearAll}>
          Clear All
        </button>
      </div>

      <div className="two-col-split">
        {/* Cart Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {items.map((item) => (
            <div key={item.id} className="surface-card cart-item-row">
              <Link to={`/products/${item.product_id}`}>
                <img
                  src={resolveImageUrl(item.image_url)}
                  alt={item.name}
                  className="cart-item-thumb"
                />
              </Link>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <Link to={`/products/${item.product_id}`} style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                    {item.name}
                  </Link>
                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => removeItem(item.id)}
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>delete</span>
                  </button>
                </div>

                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {formatCurrency(item.price)} each
                </span>

                {item.custom_message && (
                  <div
                    className="badge badge-kraft"
                    style={{ marginTop: '0.35rem', display: 'block', whiteSpace: 'normal', borderRadius: 'var(--radius-sm)' }}
                  >
                    Note: “{item.custom_message}”
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.65rem' }}>
                  <div className="qty-stepper">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>remove</span>
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={item.quantity >= item.stock_quantity}
                      onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span>
                    </button>
                  </div>

                  <strong style={{ color: 'var(--primary)' }}>{formatCurrency(item.item_total)}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Promo & Order Summary */}
        <div className="kraft-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h2 className="heading-sm">Order Summary</h2>

          {eligiblePromos.length > 0 && !appliedPromo && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {eligiblePromos.map((ep) => (
                <div
                  key={ep.id}
                  className="alert alert-info"
                  style={{ justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}
                >
                  <span style={{ fontSize: '0.82rem' }}>
                    <strong>First-Order Gift:</strong>{' '}
                    {ep.discount_type === 'percentage'
                      ? `${ep.discount_value}% off`
                      : `${formatCurrency(ep.discount_value)} off`}
                    {ep.max_discount_amount ? ` (up to ${formatCurrency(ep.max_discount_amount)})` : ''}
                    {' '}with <strong>{ep.code}</strong>
                  </span>
                  <button
                    type="button"
                    className="btn btn-sage btn-sm"
                    disabled={validatingPromo}
                    onClick={() => applyPromoCode(ep.code)}
                  >
                    Apply
                  </button>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleApplyPromo} style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              className="input"
              placeholder="Promo code (e.g. CAMPUSLOVE)"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
              style={{ textTransform: 'uppercase' }}
            />
            <button type="submit" className="btn btn-secondary" disabled={validatingPromo}>
              {validatingPromo ? '...' : 'Apply'}
            </button>
          </form>

          {promoError && <div className="alert alert-error">{promoError}</div>}

          {appliedPromo && minOrderShortfall > 0 && (
            <div className="alert alert-error" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <span>
                Add more items to reach the {formatCurrency(minOrderShortfall)} minimum for <strong>{appliedPromo.code}</strong>.
              </span>
              <button
                type="button"
                aria-label="Remove promo"
                onClick={() => {
                  setAppliedPromo(null);
                  setPromoInput('');
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
              </button>
            </div>
          )}

          {appliedPromo && minOrderShortfall === 0 && (
            <div className="alert alert-success" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <span>
                <strong>{appliedPromo.code}</strong> applied (-{formatCurrency(discountAmount)})
              </span>
              <button
                type="button"
                aria-label="Remove promo"
                onClick={() => {
                  setAppliedPromo(null);
                  setPromoInput('');
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
              </button>
            </div>
          )}

          <div>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Campus Dorm Delivery</span>
              <span style={{ color: 'var(--secondary)', fontWeight: 700 }}>FREE (0 ETB)</span>
            </div>
            {discountAmount > 0 && (
              <div className="summary-row" style={{ color: 'var(--primary)' }}>
                <span>Promo Discount</span>
                <span>-{formatCurrency(discountAmount)}</span>
              </div>
            )}
            <div className="summary-row summary-total">
              <span>Total Payable</span>
              <span style={{ color: 'var(--primary)' }}>{formatCurrency(totalPayable)}</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() =>
              navigate('/checkout', {
                state: { promoCode: appliedPromo && minOrderShortfall === 0 ? appliedPromo.code : '' }
              })
            }
          >
            <span>Proceed to Order</span>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  );
}
