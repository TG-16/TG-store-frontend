import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import OrderStatusBadge from '../components/OrderStatusBadge';
import { resolveImageUrl } from '../config/storeConfig';
import api, { getApiError } from '../services/api';
import { formatCurrency, formatDateTime, ORDER_STATUS_META } from '../utils/format';

const STEPS = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/orders/my/${id}`)
      .then(({ data }) => setOrder(data.order))
      .catch((err) => setError(getApiError(err, 'Order not found.')))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="skeleton" style={{ height: 320 }} />;

  if (error || !order) {
    return (
      <div className="surface-card empty-state">
        <h2 className="heading-md">{error || 'Order not found'}</h2>
        <Link to="/orders" className="btn btn-secondary">Back to My Orders</Link>
      </div>
    );
  }

  const currentIdx = STEPS.indexOf(order.status);

  return (
    <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <Link to="/orders" style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
            ← Back to My Orders
          </Link>
          <h1 className="heading-lg" style={{ marginTop: '0.2rem' }}>Order #{order.order_code}</h1>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Placed {formatDateTime(order.created_at)}
          </span>
        </div>
        <OrderStatusBadge status={order.status} customerView />
      </div>

      {/* Status Timeline */}
      <section className="surface-card" style={{ padding: '1.15rem' }}>
        <h2 className="heading-sm" style={{ marginBottom: '0.5rem' }}>Live Handover Status</h2>
        {order.status === 'cancelled' ? (
          <div className="alert alert-error">
            This order was cancelled. Feel free to reach out if you have any questions.
          </div>
        ) : (
          <div className="timeline">
            {STEPS.map((stepKey, idx) => {
              const meta = ORDER_STATUS_META[stepKey];
              const isDone = idx < currentIdx || order.status === 'delivered';
              const isCurrent = idx === currentIdx && order.status !== 'delivered';
              return (
                <div
                  key={stepKey}
                  className={`timeline-step ${isDone ? 'done' : ''} ${isCurrent ? 'current' : ''}`}
                >
                  <div className="timeline-node">
                    <span className="material-symbols-outlined" style={{ fontSize: 15 }}>
                      {isDone ? 'check' : meta.icon}
                    </span>
                  </div>
                  <div>
                    <div style={{ fontWeight: isCurrent || isDone ? 700 : 500, fontSize: '0.9rem' }}>
                      {meta.customerLabel}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      {meta.description}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="two-col-split">
        {/* Items */}
        <section className="surface-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <h2 className="heading-sm">Items Ordered ({order.items.length})</h2>
          {order.items.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                gap: '0.75rem',
                paddingBottom: '0.75rem',
                borderBottom: '1px solid var(--border-hairline)'
              }}
            >
              <img
                src={resolveImageUrl(item.product_image)}
                alt={item.product_name}
                style={{ width: 58, height: 68, borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700 }}>
                  {item.quantity}× {item.product_name}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {formatCurrency(item.product_price)} each
                </div>
                {item.custom_message && (
                  <div className="badge badge-kraft" style={{ marginTop: '0.35rem', whiteSpace: 'normal', borderRadius: 'var(--radius-sm)' }}>
                    Custom note: “{item.custom_message}”
                  </div>
                )}
              </div>
              <strong style={{ color: 'var(--primary)' }}>{formatCurrency(item.item_total)}</strong>
            </div>
          ))}
        </section>

        {/* Delivery & Payment Info */}
        <aside className="kraft-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h2 className="heading-sm">Delivery &amp; Payment</h2>
          <div style={{ fontSize: '0.88rem' }}>
            <strong style={{ display: 'block', color: 'var(--text-secondary)' }}>Delivery Address</strong>
            <span>{order.delivery_address}</span>
          </div>
          {order.special_note && (
            <div style={{ fontSize: '0.88rem' }}>
              <strong style={{ display: 'block', color: 'var(--text-secondary)' }}>Special Note</strong>
              <span>{order.special_note}</span>
            </div>
          )}
          <div style={{ fontSize: '0.88rem' }}>
            <strong style={{ display: 'block', color: 'var(--text-secondary)' }}>Payment Method</strong>
            <span>Cash on Delivery (Free Campus Handover)</span>
          </div>

          <div>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            {Number(order.discount_amount) > 0 && (
              <div className="summary-row" style={{ color: 'var(--primary)' }}>
                <span>Promo ({order.promo_code_snapshot})</span>
                <span>-{formatCurrency(order.discount_amount)}</span>
              </div>
            )}
            <div className="summary-row summary-total">
              <span>Total</span>
              <span style={{ color: 'var(--primary)' }}>{formatCurrency(order.total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
