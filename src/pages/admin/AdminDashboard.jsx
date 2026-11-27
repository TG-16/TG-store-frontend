import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import OrderStatusBadge from '../../components/OrderStatusBadge';
import { storeConfig } from '../../config/storeConfig';
import api from '../../services/api';
import { formatCurrency } from '../../utils/format';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/admin/dashboard/stats')
      .then((res) => setData(res.data))
      .catch((err) => console.error('Dashboard stats error', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="metrics-grid">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="skeleton" style={{ height: 118 }} />
        ))}
      </div>
    );
  }

  const stats = data?.stats || {};
  const lowStock = data?.low_stock_products || [];
  const recentOrders = data?.recent_orders || [];

  return (
    <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      {/* Top Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.65rem' }}>
        <div>
          <h1 className="heading-lg">Store Overview</h1>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            {storeConfig.campusName} Studio
          </span>
        </div>
        <span className="badge badge-sage" style={{ padding: '0.35rem 0.75rem' }}>
          <span className="pulse-dot" />
          Self-Delivery Active
        </span>
      </div>

      {/* Metrics Grid */}
      <div className="metrics-grid">
        <div className="surface-card metric-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600 }}>
            <span>Today&apos;s Orders</span>
            <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--primary)' }}>shopping_bag</span>
          </div>
          <span className="metric-value">{stats.orders_today || 0}</span>
          <span className="badge badge-sage" style={{ alignSelf: 'flex-start' }}>Live today</span>
        </div>

        <div className="surface-card metric-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600 }}>
            <span>Pending Calls</span>
            <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--primary)' }}>phone_in_talk</span>
          </div>
          <span className="metric-value" style={{ color: 'var(--primary)' }}>{stats.pending_orders || 0}</span>
          <span style={{ fontSize: '0.76rem', color: 'var(--primary)', fontWeight: 600 }}>Needs Call 1 confirmation</span>
        </div>

        <div className="surface-card metric-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600 }}>
            <span>Revenue (Today)</span>
            <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--secondary)' }}>payments</span>
          </div>
          <span className="metric-value" style={{ fontSize: '1.35rem' }}>{formatCurrency(stats.today_revenue)}</span>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
            Total: {formatCurrency(stats.total_revenue)}
          </span>
        </div>

        <div className="surface-card metric-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600 }}>
            <span>Students</span>
            <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--tertiary)' }}>school</span>
          </div>
          <span className="metric-value">{stats.total_customers || 0}</span>
          <span style={{ fontSize: '0.76rem', color: 'var(--secondary)', fontWeight: 600 }}>
            {stats.active_products || 0} active items
          </span>
        </div>
      </div>

      {/* Low Stock Alerts */}
      {lowStock.length > 0 && (
        <div className="alert alert-error" style={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
            <span className="material-symbols-outlined">warning</span>
            <div>
              <strong style={{ display: 'block' }}>Low Stock Notice</strong>
              <span style={{ fontSize: '0.84rem' }}>
                {lowStock.map((p) => `${p.name} (${p.stock_quantity} left)`).join(' · ')}
              </span>
            </div>
          </div>
          <Link to="/admin/products" className="btn btn-secondary btn-sm">Update Stock</Link>
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <span className="label-caps" style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
          Quick Actions
        </span>
        <div className="quick-actions-grid">
          <button type="button" className="surface-card quick-action-tile" onClick={() => navigate('/admin/products/new')}>
            <span className="badge badge-primary" style={{ padding: '0.45rem', borderRadius: '50%' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
            </span>
            <span>+ Product</span>
          </button>

          <button type="button" className="surface-card quick-action-tile" onClick={() => navigate('/admin/orders?status=pending')}>
            <span className="badge badge-sage" style={{ padding: '0.45rem', borderRadius: '50%' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>support_agent</span>
            </span>
            <span>Verify Calls</span>
          </button>

          <button type="button" className="surface-card quick-action-tile" onClick={() => navigate('/admin/promos')}>
            <span className="badge badge-kraft" style={{ padding: '0.45rem', borderRadius: '50%' }}>
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>local_activity</span>
            </span>
            <span>Promo Code</span>
          </button>
        </div>
      </div>

      {/* Recent Orders */}
      <section>
        <div className="section-head" style={{ marginTop: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <h2 className="heading-md">Recent Orders</h2>
            <span className="badge badge-neutral">Last {recentOrders.length}</span>
          </div>
          <Link to="/admin/orders" className="section-meta">View All →</Link>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {recentOrders.map((order) => (
            <Link
              key={order.id}
              to={`/admin/orders/${order.id}`}
              className="surface-card"
              style={{ padding: '0.9rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                <div>
                  <strong>#{order.order_code}</strong>
                  <span style={{ marginInline: '0.4rem', color: 'var(--text-muted)' }}>•</span>
                  <span style={{ fontWeight: 600 }}>{order.customer_name}</span>
                </div>
                <strong style={{ color: 'var(--primary)' }}>{formatCurrency(order.total)}</strong>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {order.items.map((it) => `${it.quantity}× ${it.product_name}`).join(', ')} · {order.delivery_address}
                </div>
                <OrderStatusBadge status={order.status} />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
