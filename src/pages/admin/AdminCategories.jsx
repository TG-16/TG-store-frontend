import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import api, { getApiError } from '../../services/api';

const EMPTY_FORM = { name: '', icon: 'local_florist', color: '#99453a' };

export default function AdminCategories() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/categories');
      setCategories(data.categories || []);
    } catch (err) {
      showToast(getApiError(err, 'Failed to load categories'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        const { data } = await api.put(`/admin/categories/${editingId}`, form);
        setCategories((prev) => prev.map((c) => (c.id === editingId ? { ...c, ...data.category } : c)));
        showToast('Category updated');
      } else {
        const { data } = await api.post('/admin/categories', form);
        setCategories((prev) => [...prev, { ...data.category, product_count: 0 }]);
        showToast('Category added');
      }
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      showToast(getApiError(err, 'Failed to save category'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"? Products will become uncategorized.`)) return;
    try {
      await api.delete(`/admin/categories/${cat.id}`);
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      showToast('Category deleted');
    } catch (err) {
      showToast(getApiError(err, 'Could not delete category'), 'error');
    }
  };

  return (
    <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <Link to="/admin/customers" style={{ fontSize: '0.84rem', color: 'var(--primary)', fontWeight: 600 }}>
            ← Students &amp; Management
          </Link>
          <h1 className="heading-lg" style={{ marginTop: '0.2rem' }}>Categories</h1>
        </div>
      </div>

      <div className="two-col-split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          {loading ? (
            <div className="skeleton" style={{ height: 220 }} />
          ) : (
            categories.map((cat) => (
              <div key={cat.id} className="surface-card" style={{ padding: '0.85rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: cat.color || 'var(--primary)',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                      {cat.icon || 'category'}
                    </span>
                  </div>
                  <div>
                    <strong style={{ display: 'block' }}>{cat.name}</strong>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      /{cat.slug} · {cat.product_count || 0} products
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.35rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setEditingId(cat.id);
                      setForm({
                        name: cat.name,
                        icon: cat.icon || 'category',
                        color: cat.color || '#99453a'
                      });
                    }}
                  >
                    Edit
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(cat)}>
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSubmit} className="surface-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <h2 className="heading-sm">{editingId ? 'Edit Category' : 'Add New Category'}</h2>

          <div className="form-field">
            <label className="form-label" htmlFor="cat-name">Category Name</label>
            <input
              id="cat-name"
              type="text"
              className="input"
              placeholder="e.g. Anniversary Gifts"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="cat-icon">Material Icon Name</label>
            <input
              id="cat-icon"
              type="text"
              className="input"
              placeholder="e.g. local_florist, flight, favorite, cake"
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="cat-color">Accent Color</label>
            <input
              id="cat-color"
              type="color"
              className="input"
              style={{ padding: 4, height: 46 }}
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
              >
                Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary-deep" style={{ flex: 1 }} disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save Category' : 'Add Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
