import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { resolveImageUrl } from '../config/storeConfig';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import api, { getApiError } from '../services/api';
import { formatCurrency } from '../utils/format';

export default function Checkout() {
  const { user, setUser } = useAuth();
  const { items, subtotal, fetchCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const initialPromo = location.state?.promoCode || '';
  const [promoCode, setPromoCode] = useState(initialPromo);
  const [promoSummary, setPromoSummary] = useState(null);
  const [deliveryAddress, setDeliveryAddress] = useState(user?.dorm_block_room || '');
  const [specialNote, setSpecialNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (user?.dorm_block_room && !deliveryAddress) {
      setDeliveryAddress(user.dorm_block_room);
    }
  }, [user, deliveryAddress]);

  useEffect(() => {
    if (!initialPromo || subtotal <= 0) return;
    api
      .post('/promo/validate', { code: initialPromo, subtotal })
      .then(({ data }) => setPromoSummary(data))
      .catch(() => setPromoSummary(null));
  }, [initialPromo, subtotal]);

  if (placedOrder) {
    return (
      <div className="surface-card empty-state fade-in-up" style={{ maxWidth: 520, margin: '2rem auto', padding: '2rem 1.5rem' }}>
        <div
          className="empty-icon"
          style={{ width: 68, height: 68, backgroundColor: 'var(--secondary-soft)', color: 'var(--on-secondary-soft)' }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 34 }}>check_circle</span>
        </div>
        <span className="badge badge-sage">Order Confirmed</span>
        <h1 className="heading-lg">Thank you! #{placedOrder.order_code}</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          We have received your order for <strong>{formatCurrency(placedOrder.total)}</strong> (Cash on Delivery).
          <br />
          <strong>We will call you on {user?.phone_number} to confirm shortly</strong> before crafting your order.
        </p>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.75rem' }}>
          <Link to={`/orders/${placedOrder.id}`} className="btn btn-primary">
            Track Order Status
          </Link>
          <Link to="/products" className="btn btn-secondary">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="surface-card empty-state" style={{ maxWidth: 460, margin: '2rem auto' }}>
        <h2 className="heading-md">Your cart is empty</h2>
        <Link to="/products" className="btn btn-primary">Browse Catalog</Link>
      </div>
    );
  }

  const discountAmount = promoSummary ? Number(promoSummary.discount_amount || 0) : 0;
  const totalPayable = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    if (!deliveryAddress.trim() || deliveryAddress.trim().length < 3) {
      setError('Please enter your campus Dorm / Block / Room so we know where to deliver.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/orders', {
        delivery_address: deliveryAddress.trim(),
        special_note: specialNote.trim() || undefined,
        promo_code: promoCode || undefined
      });
      if (data.updated_dorm_block_room && user) {
        setUser({ ...user, dorm_block_room: data.updated_dorm_block_room });
      }
      await fetchCart();
      setPlacedOrder(data.order);
      showToast(`Order #${data.order.order_code} placed!`);
    } catch (err) {
      setError(getApiError(err, 'Could not place order.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fade-in-up">
      <div className="section-head" style={{ marginTop: 0 }}>
        <div>
          <span className="label-caps" style={{ color: 'var(--primary)' }}>
            Campus Handover Checkout
          </span>
          <h1 className="heading-lg">Complete Your Order</h1>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/cart')}>
          ← Edit Cart
        </button>
      </div>

      <form onSubmit={handlePlaceOrder} className="two-col-split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Read-only Student Profile */}
          <section className="surface-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>badge</span>
                <strong style={{ fontSize: '0.98rem' }}>Student Profile</strong>
              </div>
              <span className="badge badge-sage">Auto-filled</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-field">
                <label className="form-label">Full Name</label>
                <input type="text" className="input" value={user?.full_name || ''} readOnly />
              </div>
              <div className="form-field">
                <label className="form-label">Phone Number</label>
                <input type="text" className="input" value={user?.phone_number || ''} readOnly />
              </div>
            </div>
          </section>

          {/* Delivery Details */}
          <section className="surface-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>location_on</span>
                <strong style={{ fontSize: '0.98rem' }}>Campus Delivery Location</strong>
              </div>
              <span className="label-caps" style={{ color: 'var(--primary)' }}>Mandatory</span>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="delivery-address">
                <span>Dorm / Block / Room</span>
                {user?.dorm_block_room && <span style={{ color: 'var(--secondary)' }}>Saved from profile</span>}
              </label>
              <input
                id="delivery-address"
                type="text"
                className="input"
                placeholder="e.g. Main Campus, Block 14, Room 208"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="special-note">
                <span>Special Delivery Note</span>
                <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>Optional</span>
              </label>
              <textarea
                id="special-note"
                className="textarea"
                placeholder="e.g. It's a surprise, please don't call before 5 PM"
                value={specialNote}
                onChange={(e) => setSpecialNote(e.target.value)}
              />
            </div>
          </section>

          {/* Payment Method */}
          <section className="surface-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>payments</span>
              <strong style={{ fontSize: '0.98rem' }}>Payment Method</strong>
            </div>

            <div
              style={{
                padding: '0.9rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--secondary-soft)',
                color: 'var(--on-secondary-soft)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
                  <span className="material-symbols-outlined material-filled">check_circle</span>
                  <span>Cash on Delivery</span>
                </div>
                <span className="badge badge-sage" style={{ border: '1px solid currentColor' }}>Only Option</span>
              </div>
              <p style={{ margin: '0.35rem 0 0 1.7rem', fontSize: '0.82rem' }}>
                Pay in cash when your paper creation is delivered to your dorm. Zero advance fee.
              </p>
            </div>
          </section>
        </div>

        {/* Order Summary */}
        <aside className="kraft-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 className="heading-sm">Order Summary</h2>
            <span className="badge badge-neutral">{items.length} items</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {items.map((item) => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <img
                  src={resolveImageUrl(item.image_url)}
                  alt={item.name}
                  style={{ width: 46, height: 46, borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.86rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.quantity}x {item.name}
                  </div>
                  {item.custom_message && (
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                      “{item.custom_message}”
                    </div>
                  )}
                </div>
                <span style={{ fontWeight: 700, fontSize: '0.875rem' }}>{formatCurrency(item.item_total)}</span>
              </div>
            ))}
          </div>

          <div>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Campus Delivery</span>
              <span style={{ color: 'var(--secondary)', fontWeight: 700 }}>FREE (0 ETB)</span>
            </div>
            {discountAmount > 0 && (
              <div className="summary-row" style={{ color: 'var(--primary)' }}>
                <span>Promo ({promoCode})</span>
                <span>-{formatCurrency(discountAmount)}</span>
              </div>
            )}
            <div className="summary-row summary-total">
              <span>Total Payable</span>
              <span style={{ color: 'var(--primary)' }}>{formatCurrency(totalPayable)}</span>
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
            We will call you first to confirm before making your order.
          </p>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            <span className="material-symbols-outlined" style={{ fontSize: 19 }}>check_circle</span>
            <span>{submitting ? 'Placing Order...' : `Confirm & Place Order · ${formatCurrency(totalPayable)}`}</span>
          </button>
        </aside>
      </form>
    </div>
  );
}
