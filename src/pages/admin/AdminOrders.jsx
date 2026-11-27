import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Modal from '../../components/Modal';
import OrderStatusBadge from '../../components/OrderStatusBadge';
import { resolveImageUrl } from '../../config/storeConfig';
import { useToast } from '../../context/ToastContext';
import api, { getApiError } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/format';

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending Call' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'preparing', label: 'Being Prepared' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' }
];

const NEXT_STEP_ACTION = {
  pending: { next: 'confirmed', label: 'Mark Confirmed', icon: 'verified', btnClass: 'btn-primary-deep' },
  confirmed: { next: 'preparing', label: 'Start Crafting', icon: 'content_cut', btnClass: 'btn-primary' },
  preparing: { next: 'out_for_delivery', label: 'Ready for Delivery', icon: 'local_shipping', btnClass: 'btn-primary' },
  out_for_delivery: { next: 'delivered', label: 'Mark Delivered & Cash Received', icon: 'task_alt', btnClass: 'btn-sage' }
};

export default function AdminOrders() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const statusFilter = searchParams.get('status') || 'all';
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [noteModalOrder, setNoteModalOrder] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/orders', {
        params: {
          status: statusFilter,
          date: dateFilter || undefined,
          search: search.trim() || undefined
        }
      });
      setOrders(data.orders || []);
    } catch (err) {
      showToast(getApiError(err, 'Failed to load orders'), 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, dateFilter, search, showToast]);

  useEffect(() => {
    const t = setTimeout(fetchOrders, 150);
    return () => clearTimeout(t);
  }, [fetchOrders]);

  const handleStatusUpdate = async (orderId, nextStatus) => {
    try {
      const { data } = await api.put(`/admin/orders/${orderId}/status`, { status: nextStatus });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      showToast(`Order #${data.order.order_code} updated`);
    } catch (err) {
      showToast(getApiError(err, 'Could not update order'), 'error');
    }
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!noteModalOrder) return;
    setSavingNote(true);
    try {
      const { data } = await api.put(`/admin/orders/${noteModalOrder.id}/status`, {
        admin_note: noteText
      });
      setOrders((prev) => prev.map((o) => (o.id === noteModalOrder.id ? data.order : o)));
      setNoteModalOrder(null);
      showToast('Internal delivery note saved');
    } catch (err) {
      showToast(getApiError(err, 'Could not save note'), 'error');
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <h1 className="heading-lg">Fulfillment Queue</h1>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Manage campus orders, calls, and cash-on-delivery handovers
          </span>
        </div>
        <span className="badge badge-sage">{orders.length} listed</span>
      </div>

      {/* 2-Call Flow Banner */}
      <div className="alert alert-info">
        <span className="material-symbols-outlined">phone_in_talk</span>
        <div>
          <strong style={{ display: 'block' }}>Two-Call Personal Handover Flow</strong>
          <span style={{ fontSize: '0.82rem' }}>
            Call 1 to confirm order &amp; custom notes before crafting, then Call 2 once finished and outside their dorm.
          </span>
        </div>
      </div>

      {/* Search & Date */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.65rem' }}>
        <div className="search-wrap">
          <span className="material-symbols-outlined search-icon">search</span>
          <input
            type="text"
            className="input search-input"
            placeholder="Search order ID, student name, dorm..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <input
          type="date"
          className="input"
          aria-label="Filter by date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          style={{ width: 'auto' }}
        />
      </div>

      {/* Filter Chips */}
      <div className="chip-row">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`chip ${statusFilter === tab.key ? 'active' : ''}`}
            onClick={() => {
              const next = new URLSearchParams(searchParams);
              if (tab.key === 'all') next.delete('status');
              else next.set('status', tab.key);
              setSearchParams(next, { replace: true });
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="admin-cards-grid">
          {[1, 2].map((n) => (
            <div key={n} className="skeleton" style={{ height: 260 }} />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="surface-card empty-state">
          <h2 className="heading-md">No matching orders</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Try another status filter or clear search.</p>
        </div>
      ) : (
        <div className="admin-cards-grid">
          {orders.map((order) => {
            const nextAction = NEXT_STEP_ACTION[order.status];
            return (
              <article
                key={order.id}
                className="surface-card"
                style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
              >
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <div>
                    <Link to={`/admin/orders/${order.id}`} style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--primary)' }}>
                      #{order.order_code}
                    </Link>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'block' }}>
                      {formatDateTime(order.created_at)}
                    </span>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                {/* Recipient & Call Action */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
                  <div style={{ minWidth: 0 }}>
                    <div className="heading-sm">{order.customer_name}</div>
                    <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                      📍 {order.delivery_address}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {order.customer_phone}
                    </div>
                  </div>
                  <a href={`tel:${order.customer_phone}`} className="btn btn-secondary btn-sm">
                    <span className="material-symbols-outlined" style={{ fontSize: 17, color: 'var(--primary)' }}>call</span>
                    <span>Call</span>
                  </a>
                </div>

                {/* Items */}
                <div style={{ backgroundColor: 'var(--bg-surface-low)', borderRadius: 'var(--radius-md)', padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  {order.items.map((item) => (
                    <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <img
                          src={resolveImageUrl(item.product_image)}
                          alt={item.product_name}
                          style={{ width: 42, height: 42, borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                            {item.quantity}× {item.product_name}
                          </div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            {formatCurrency(item.item_total)}
                          </div>
                        </div>
                      </div>
                      {item.custom_message && (
                        <div className="surface-card" style={{ padding: '0.45rem 0.65rem', fontSize: '0.82rem', fontStyle: 'italic' }}>
                          “{item.custom_message}”
                        </div>
                      )}
                    </div>
                  ))}
                  {order.special_note && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
                      Note: {order.special_note}
                    </div>
                  )}
                  {order.admin_note && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--secondary)' }}>
                      Admin note: {order.admin_note}
                    </div>
                  )}
                </div>

                {/* Payment Total */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <span className="label-caps" style={{ color: 'var(--text-muted)', display: 'block' }}>
                      Cash on Delivery
                    </span>
                    {order.promo_code_snapshot && (
                      <span className="badge badge-primary" style={{ marginTop: 2 }}>
                        {order.promo_code_snapshot} (-{formatCurrency(order.discount_amount)})
                      </span>
                    )}
                  </div>
                  <strong style={{ fontSize: '1.15rem', color: 'var(--primary)' }}>
                    {formatCurrency(order.total)}
                  </strong>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: 'auto' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setNoteModalOrder(order);
                      setNoteText(order.admin_note || '');
                    }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>edit_note</span>
                    <span>Note</span>
                  </button>

                  <Link to={`/admin/orders/${order.id}`} className="btn btn-secondary btn-sm">
                    Details
                  </Link>

                  {nextAction && (
                    <button
                      type="button"
                      className={`btn btn-sm ${nextAction.btnClass}`}
                      style={{ flex: 1 }}
                      onClick={() => handleStatusUpdate(order.id, nextAction.next)}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>{nextAction.icon}</span>
                      <span>{nextAction.label}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add Internal Note Modal */}
      <Modal
        isOpen={Boolean(noteModalOrder)}
        onClose={() => setNoteModalOrder(null)}
        title={noteModalOrder ? `Delivery Note · #${noteModalOrder.order_code}` : ''}
      >
        <form onSubmit={handleSaveNote} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <textarea
            className="textarea"
            placeholder="Internal delivery/call notes (e.g. Confirmed via call at 4:10 PM, deliver at 6 PM)"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
          />
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setNoteModalOrder(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={savingNote}>
              {savingNote ? 'Saving...' : 'Save Note'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
