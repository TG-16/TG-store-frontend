import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import OrderStatusBadge from '../components/OrderStatusBadge';
import api from '../services/api';
import { formatCurrency, formatDateTime } from '../utils/format';

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my')
      .then(({ data }) => setOrders(data.orders || []))
      .catch((err) => console.error('Failed to load orders', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="fade-in-up">
      <div className="section-head" style={{ marginTop: 0 }}>
        <div>
          <span className="label-caps" style={{ color: 'var(--primary)' }}>Order Tracking</span>
          <h1 className="heading-lg">My Orders</h1>
        </div>
        <Link to="/products" className="btn btn-secondary btn-sm">Shop More</Link>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[1, 2, 3].map((n) => (
            <div key={n} className="skeleton" style={{ height: 120 }} />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="surface-card empty-state">
          <div className="empty-icon">
            <span className="material-symbols-outlined">receipt_long</span>
          </div>
          <h2 className="heading-md">No orders yet</h2>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Once you order a handmade piece, you can track every step right here.
          </p>
          <Link to="/products" className="btn btn-primary">Explore Catalog</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/orders/${order.id}`}
              className="surface-card"
              style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                <div>
                  <strong style={{ fontSize: '1rem' }}>#{order.order_code}</strong>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
                    {formatDateTime(order.created_at)}
                  </span>
                </div>
                <OrderStatusBadge status={order.status} customerView />
              </div>

              <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                {order.items.map((it) => `${it.quantity}× ${it.product_name}`).join(', ')}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.35rem', borderTop: '1px solid var(--border-hairline)' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  📍 {order.delivery_address}
                </span>
                <strong style={{ color: 'var(--primary)', fontSize: '1rem' }}>
                  {formatCurrency(order.total)}
                </strong>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
