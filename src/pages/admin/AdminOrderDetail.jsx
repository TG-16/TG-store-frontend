import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import OrderStatusBadge from '../../components/OrderStatusBadge';
import { resolveImageUrl } from '../../config/storeConfig';
import { useToast } from '../../context/ToastContext';
import api, { getApiError } from '../../services/api';
import { formatCurrency, formatDateTime, ORDER_STATUS_META } from '../../utils/format';

export default function AdminOrderDetail() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('pending');
  const [adminNote, setAdminNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get(`/admin/orders/${id}`)
      .then(({ data }) => {
        setOrder(data.order);
        setStatus(data.order.status);
        setAdminNote(data.order.admin_note || '');
      })
      .catch((err) => showToast(getApiError(err, 'Order not found'), 'error'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put(`/admin/orders/${id}/status`, {
        status,
        admin_note: adminNote
      });
      setOrder(data.order);
      showToast('Order updated');
    } catch (err) {
      showToast(getApiError(err, 'Failed to update order'), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="skeleton" style={{ height: 320 }} />;
  if (!order) {
    return (
      <div className="surface-card empty-state">
        <h2 className="heading-md">Order not found</h2>
        <Link to="/admin/orders" className="btn btn-secondary">Back to Queue</Link>
      </div>
    );
  }

  return (
    <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <Link to="/admin/orders" style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
            ← Back to Fulfillment Queue
          </Link>
          <h1 className="heading-lg" style={{ marginTop: '0.2rem' }}>Order #{order.order_code}</h1>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Placed {formatDateTime(order.created_at)}
          </span>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="two-col-split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <section className="surface-card" style={{ padding: '1.15rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <div>
              <span className="label-caps" style={{ color: 'var(--text-muted)' }}>Customer</span>
              <h2 className="heading-md">{order.customer_name}</h2>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{order.customer_phone}</div>
              <div style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>📍 {order.delivery_address}</div>
            </div>
            <a href={`tel:${order.customer_phone}`} className="btn btn-primary">
              <span className="material-symbols-outlined">call</span>
              <span>Call Student</span>
            </a>
          </section>

          <section className="surface-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <h2 className="heading-sm">Items ({order.items.length})</h2>
            {order.items.map((item) => (
              <div key={item.id} style={{ display: 'flex', gap: '0.75rem', paddingBottom: '0.65rem', borderBottom: '1px solid var(--border-hairline)' }}>
                <img
                  src={resolveImageUrl(item.product_image)}
                  alt={item.product_name}
                  style={{ width: 56, height: 64, borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{item.quantity}× {item.product_name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {formatCurrency(item.product_price)} each
                  </div>
                  {item.custom_message && (
                    <div className="badge badge-kraft" style={{ marginTop: 4, whiteSpace: 'normal' }}>
                      Custom: “{item.custom_message}”
                    </div>
                  )}
                </div>
                <strong style={{ color: 'var(--primary)' }}>{formatCurrency(item.item_total)}</strong>
              </div>
            ))}

            {order.special_note && (
              <div className="alert alert-info">
                <strong>Customer Special Note:</strong> {order.special_note}
              </div>
            )}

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
                <span>Total Cash Due</span>
                <span style={{ color: 'var(--primary)' }}>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </section>
        </div>

        {/* Status & Admin Note Form */}
        <form onSubmit={handleSave} className="surface-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h2 className="heading-sm">Update Fulfillment Status</h2>

          <div className="form-field">
            <label className="form-label" htmlFor="order-status">Order Status</label>
            <select
              id="order-status"
              className="select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {Object.entries(ORDER_STATUS_META).map(([key, meta]) => (
                <option key={key} value={key}>{meta.label}</option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="admin-note">Internal Delivery / Call Note</label>
            <textarea
              id="admin-note"
              className="textarea"
              placeholder="e.g. Call 1 confirmed at 2 PM. Deliver after 5 PM."
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
            {saving ? 'Saving...' : 'Save Order Update'}
          </button>
        </form>
      </div>
    </div>
  );
}
