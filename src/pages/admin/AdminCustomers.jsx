import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../../components/Modal';
import OrderStatusBadge from '../../components/OrderStatusBadge';
import { useToast } from '../../context/ToastContext';
import api, { getApiError } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/format';

export default function AdminCustomers() {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedDetail, setSelectedDetail] = useState(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/customers', {
        params: { search: search.trim() || undefined }
      });
      setCustomers(data.customers || []);
    } catch (err) {
      showToast(getApiError(err, 'Failed to load customers'), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, showToast]);

  useEffect(() => {
    const t = setTimeout(loadCustomers, 150);
    return () => clearTimeout(t);
  }, [loadCustomers]);

  const openDetail = async (id) => {
    try {
      const { data } = await api.get(`/admin/customers/${id}`);
      setSelectedDetail(data);
    } catch (err) {
      showToast(getApiError(err, 'Could not load customer details'), 'error');
    }
  };

  const handleToggleActive = async (customer) => {
    try {
      const { data } = await api.put(`/admin/customers/${customer.id}/status`, {
        is_active: !customer.is_active
      });
      setCustomers((prev) =>
        prev.map((c) => (c.id === customer.id ? { ...c, is_active: data.is_active } : c))
      );
      showToast(data.is_active ? 'Customer enabled' : 'Customer disabled');
    } catch (err) {
      showToast(getApiError(err, 'Failed to update status'), 'error');
    }
  };

  return (
    <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.65rem' }}>
        <div>
          <h1 className="heading-lg">Student Customers</h1>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            {customers.length} registered students
          </span>
        </div>
        <Link to="/admin/categories" className="btn btn-secondary btn-sm">
          <span className="material-symbols-outlined" style={{ fontSize: 17 }}>category</span>
          <span>Manage Categories</span>
        </Link>
      </div>

      <div className="search-wrap">
        <span className="material-symbols-outlined search-icon">search</span>
        <input
          type="text"
          className="input search-input"
          placeholder="Search student name, phone, or dorm..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="admin-cards-grid">
          {[1, 2, 3].map((n) => (
            <div key={n} className="skeleton" style={{ height: 120 }} />
          ))}
        </div>
      ) : (
        <div className="admin-cards-grid">
          {customers.map((c) => (
            <div key={c.id} className="surface-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                <div>
                  <h3 className="heading-sm">{c.full_name}</h3>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{c.phone_number}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {c.dorm_block_room || 'No dorm address saved yet'}
                  </div>
                </div>
                <label className="switch" title={c.is_active ? 'Active account' : 'Disabled'}>
                  <input
                    type="checkbox"
                    checked={c.is_active}
                    onChange={() => handleToggleActive(c)}
                  />
                  <span className="switch-track" />
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.45rem', borderTop: '1px solid var(--border-hairline)', fontSize: '0.82rem' }}>
                <span>
                  <strong>{c.order_count}</strong> orders · <strong style={{ color: 'var(--primary)' }}>{formatCurrency(c.total_spent)}</strong>
                </span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => openDetail(c.id)}>
                  View History
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Customer Detail Modal */}
      <Modal
        isOpen={Boolean(selectedDetail)}
        onClose={() => setSelectedDetail(null)}
        title={selectedDetail?.customer.full_name}
        subtitle={
          selectedDetail
            ? `${selectedDetail.customer.phone_number} · Joined ${formatDate(selectedDetail.customer.created_at)}`
            : ''
        }
      >
        {selectedDetail && (
          <>
            <div className="kraft-card" style={{ padding: '0.75rem', marginBottom: '1rem', fontSize: '0.86rem' }}>
              <strong>Saved Dorm:</strong> {selectedDetail.customer.dorm_block_room || 'Not set'}
            </div>

            <h3 className="heading-sm" style={{ marginBottom: '0.5rem' }}>
              Order History ({selectedDetail.orders.length})
            </h3>
            {selectedDetail.orders.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>No orders placed yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {selectedDetail.orders.map((o) => (
                  <Link
                    key={o.id}
                    to={`/admin/orders/${o.id}`}
                    className="surface-card"
                    style={{ padding: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    onClick={() => setSelectedDetail(null)}
                  >
                    <div>
                      <strong>#{o.order_code}</strong>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{formatDate(o.created_at)}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <OrderStatusBadge status={o.status} />
                      <strong style={{ color: 'var(--primary)' }}>{formatCurrency(o.total)}</strong>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </Modal>
    </div>
  );
}
