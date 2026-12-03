import { useCallback, useEffect, useState } from 'react';
import Modal from '../../components/Modal';
import { useToast } from '../../context/ToastContext';
import api, { getApiError } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/format';

const EMPTY_FORM = {
  code: '',
  discount_type: 'fixed',
  discount_value: '',
  max_discount_amount: '',
  min_order_amount: '0',
  max_uses: '',
  max_uses_per_user: '',
  first_order_only: false,
  expiry_date: '',
  is_active: true
};

export default function AdminPromos() {
  const { showToast } = useToast();
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchPromos = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/promos');
      setPromos(data.promos || []);
    } catch (err) {
      showToast(getApiError(err, 'Failed to load promo codes'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchPromos();
  }, [fetchPromos]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (promo) => {
    setEditingId(promo.id);
    setForm({
      code: promo.code,
      discount_type: promo.discount_type,
      discount_value: String(promo.discount_value),
      max_discount_amount: promo.max_discount_amount !== null && promo.max_discount_amount !== undefined
        ? String(promo.max_discount_amount)
        : '',
      min_order_amount: String(promo.min_order_amount || 0),
      max_uses: promo.max_uses !== null && promo.max_uses !== undefined ? String(promo.max_uses) : '',
      max_uses_per_user: promo.max_uses_per_user !== null && promo.max_uses_per_user !== undefined
        ? String(promo.max_uses_per_user)
        : '',
      first_order_only: Boolean(promo.first_order_only),
      expiry_date: promo.expiry_date ? promo.expiry_date.slice(0, 10) : '',
      is_active: promo.is_active
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        code: form.code.trim().toUpperCase(),
        discount_type: form.discount_type,
        discount_value: Number(form.discount_value),
        max_discount_amount: form.max_discount_amount ? Number(form.max_discount_amount) : null,
        min_order_amount: Number(form.min_order_amount || 0),
        max_uses: form.max_uses ? Number(form.max_uses) : null,
        max_uses_per_user: form.max_uses_per_user ? Number(form.max_uses_per_user) : null,
        first_order_only: Boolean(form.first_order_only),
        expiry_date: form.expiry_date ? `${form.expiry_date} 23:59:59` : null,
        is_active: form.is_active
      };

      if (editingId) {
        const { data } = await api.put(`/admin/promos/${editingId}`, payload);
        setPromos((prev) => prev.map((p) => (p.id === editingId ? data.promo : p)));
        showToast('Promo code updated!');
      } else {
        const { data } = await api.post('/admin/promos', payload);
        setPromos((prev) => [data.promo, ...prev]);
        showToast(`Promo ${data.promo.code} created!`);
      }
      setModalOpen(false);
    } catch (err) {
      showToast(getApiError(err, 'Could not save promo'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (promo) => {
    try {
      const { data } = await api.put(`/admin/promos/${promo.id}`, {
        is_active: !promo.is_active
      });
      setPromos((prev) => prev.map((p) => (p.id === promo.id ? data.promo : p)));
      showToast(data.promo.is_active ? 'Promo enabled' : 'Promo disabled');
    } catch (err) {
      showToast(getApiError(err, 'Could not update promo'), 'error');
    }
  };

  const handleDelete = async (promo) => {
    if (!window.confirm(`Delete promo code "${promo.code}"?`)) return;
    try {
      await api.delete(`/admin/promos/${promo.id}`);
      setPromos((prev) => prev.filter((p) => p.id !== promo.id));
      showToast('Promo code deleted');
    } catch (err) {
      showToast(getApiError(err, 'Could not delete promo'), 'error');
    }
  };

  const activeCount = promos.filter((p) => p.is_active).length;
  const totalClaims = promos.reduce((sum, p) => sum + Number(p.used_count || 0), 0);

  return (
    <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.65rem' }}>
        <div>
          <span className="label-caps" style={{ color: 'var(--secondary)' }}>Campus Discounts</span>
          <h1 className="heading-lg">Promos &amp; Discounts</h1>
        </div>
        <button type="button" className="btn btn-primary-deep" onClick={openCreateModal}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
          <span>New Promo</span>
        </button>
      </div>

      {/* Metrics */}
      <div className="metrics-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
        <div className="surface-card metric-card">
          <span style={{ fontSize: '0.78rem', color: 'var(--secondary)', fontWeight: 600 }}>Active Vouchers</span>
          <span className="metric-value">{activeCount}</span>
        </div>
        <div className="surface-card metric-card">
          <span style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 600 }}>Total Claimed</span>
          <span className="metric-value" style={{ color: 'var(--primary)' }}>{totalClaims}</span>
        </div>
      </div>

      {loading ? (
        <div className="admin-cards-grid">
          {[1, 2].map((n) => (
            <div key={n} className="skeleton" style={{ height: 180 }} />
          ))}
        </div>
      ) : (
        <div className="admin-cards-grid">
          {promos.map((promo) => {
            const pct = promo.max_uses
              ? Math.min(100, Math.round((promo.used_count / promo.max_uses) * 100))
              : 0;
            return (
              <article key={promo.id} className="surface-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '1.1rem', letterSpacing: '0.05em', fontFamily: 'monospace' }}>
                        {promo.code}
                      </strong>
                      <span className={`badge ${promo.is_active ? 'badge-sage' : 'badge-neutral'}`}>
                        {promo.is_active ? 'Active' : 'Disabled'}
                      </span>
                      {promo.first_order_only && (
                        <span className="badge badge-primary">1st Order Only</span>
                      )}
                      {promo.max_uses_per_user && (
                        <span className="badge badge-neutral">Limit {promo.max_uses_per_user} / user</span>
                      )}
                    </div>
                    <div style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.88rem', marginTop: 2 }}>
                      {promo.discount_type === 'percentage'
                        ? `${promo.discount_value}% off whole cart`
                        : `${formatCurrency(promo.discount_value)} fixed discount`}
                      {promo.max_discount_amount ? ` · Max ${formatCurrency(promo.max_discount_amount)}` : ''}
                      {promo.min_order_amount > 0 ? ` · Min ${formatCurrency(promo.min_order_amount)}` : ''}
                    </div>
                  </div>

                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={promo.is_active}
                      onChange={() => handleToggle(promo)}
                    />
                    <span className="switch-track" />
                  </label>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                    <span>Redemptions</span>
                    <strong>
                      {promo.used_count} {promo.max_uses ? `/ ${promo.max_uses} used (${pct}%)` : 'used'}
                    </strong>
                  </div>
                  {promo.max_uses && (
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  <span>Expires: {promo.expiry_date ? formatDate(promo.expiry_date) : 'No expiry'}</span>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEditModal(promo)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(promo)}>
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Promo Code' : 'Quick Promo Creator'}
      >
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div className="form-field">
            <label className="form-label" htmlFor="promo-code">Code String</label>
            <input
              id="promo-code"
              type="text"
              className="input"
              placeholder="e.g. DORM20"
              style={{ textTransform: 'uppercase' }}
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              required
            />
          </div>

          <div className="form-field">
            <span className="form-label">Discount Type</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <button
                type="button"
                className={`btn btn-sm ${form.discount_type === 'fixed' ? 'btn-sage' : 'btn-secondary'}`}
                onClick={() => setForm({ ...form, discount_type: 'fixed' })}
              >
                Fixed Amount (ETB)
              </button>
              <button
                type="button"
                className={`btn btn-sm ${form.discount_type === 'percentage' ? 'btn-sage' : 'btn-secondary'}`}
                onClick={() => setForm({ ...form, discount_type: 'percentage' })}
              >
                Percentage (%)
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-field">
              <label className="form-label" htmlFor="promo-val">
                Value ({form.discount_type === 'percentage' ? '%' : 'ETB'})
              </label>
              <input
                id="promo-val"
                type="number"
                min="1"
                step="0.5"
                className="input"
                value={form.discount_value}
                onChange={(e) => setForm({ ...form, discount_value: e.target.value })}
                required
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="promo-min">Min Order (ETB)</label>
              <input
                id="promo-min"
                type="number"
                min="0"
                className="input"
                value={form.min_order_amount}
                onChange={(e) => setForm({ ...form, min_order_amount: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-field">
              <label className="form-label" htmlFor="promo-cap">Max Discount (ETB, Optional)</label>
              <input
                id="promo-cap"
                type="number"
                min="1"
                step="0.5"
                className="input"
                placeholder="No cap"
                value={form.max_discount_amount}
                onChange={(e) => setForm({ ...form, max_discount_amount: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="promo-per-user">Uses Per User (Optional)</label>
              <input
                id="promo-per-user"
                type="number"
                min="1"
                className="input"
                placeholder="Unlimited"
                value={form.max_uses_per_user}
                onChange={(e) => setForm({ ...form, max_uses_per_user: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-field">
              <label className="form-label" htmlFor="promo-max">Max Total Uses (Optional)</label>
              <input
                id="promo-max"
                type="number"
                min="1"
                className="input"
                placeholder="Unlimited"
                value={form.max_uses}
                onChange={(e) => setForm({ ...form, max_uses: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="promo-exp">Expiry Date</label>
              <input
                id="promo-exp"
                type="date"
                className="input"
                value={form.expiry_date}
                onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
              />
            </div>
          </div>

          <div
            className="kraft-card"
            style={{ padding: '0.7rem 0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}
          >
            <div>
              <label className="form-label" htmlFor="promo-first-only" style={{ marginBottom: 2, display: 'block' }}>
                First-Order Only (Welcome Promo)
              </label>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                Valid only for customers with 0 active/completed orders.
              </span>
            </div>
            <label className="switch">
              <input
                id="promo-first-only"
                type="checkbox"
                checked={form.first_order_only}
                onChange={(e) => setForm({ ...form, first_order_only: e.target.checked })}
              />
              <span className="switch-track" />
            </label>
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.35rem' }}>
            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary-deep" style={{ flex: 1 }} disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Promo'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
