import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { isVideoMedia, resolveImageUrl } from '../../config/storeConfig';
import { useToast } from '../../context/ToastContext';
import api, { getApiError } from '../../services/api';

export default function AdminProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('10');
  const [isCustomOrderable, setIsCustomOrderable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [existingImages, setExistingImages] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const filePreviews = useMemo(
    () =>
      selectedFiles.map((file) => ({
        file,
        url: URL.createObjectURL(file),
        isVideo: isVideoMedia(file)
      })),
    [selectedFiles]
  );

  useEffect(() => {
    return () => {
      filePreviews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [filePreviews]);

  useEffect(() => {
    api
      .get('/admin/categories')
      .then(({ data }) => {
        const cats = data.categories || [];
        setCategories(cats);
        if (!isEdit && cats.length && !categoryId) {
          setCategoryId(String(cats[0].id));
        }
      })
      .catch(() => {});
  }, [isEdit, categoryId]);

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/admin/products/${id}`)
      .then(({ data }) => {
        const p = data.product;
        setName(p.name);
        setDescription(p.description);
        setCategoryId(p.category_id ? String(p.category_id) : '');
        setPrice(String(p.price));
        setStockQuantity(String(p.stock_quantity));
        setIsCustomOrderable(Boolean(p.is_custom_orderable));
        setIsFeatured(Boolean(p.is_featured));
        setIsActive(Boolean(p.is_active));
        setExistingImages(p.images || []);
      })
      .catch((err) => setError(getApiError(err, 'Product not found')))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/admin/products/${id}`, {
          name,
          description,
          category_id: categoryId || null,
          price: Number(price),
          stock_quantity: Number(stockQuantity),
          is_custom_orderable: isCustomOrderable,
          is_featured: isFeatured,
          is_active: isActive
        });

        if (selectedFiles.length) {
          const fd = new FormData();
          selectedFiles.forEach((f) => fd.append('images', f));
          await api.post(`/admin/products/${id}/images`, fd);
        }
        showToast('Product updated!');
      } else {
        const fd = new FormData();
        fd.append('name', name);
        fd.append('description', description);
        if (categoryId) fd.append('category_id', categoryId);
        fd.append('price', price);
        fd.append('stock_quantity', stockQuantity);
        fd.append('is_custom_orderable', String(isCustomOrderable));
        fd.append('is_featured', String(isFeatured));
        fd.append('is_active', String(isActive));
        selectedFiles.forEach((f) => fd.append('images', f));

        await api.post('/admin/products', fd);
        showToast('Product created!');
      }
      navigate('/admin/products');
    } catch (err) {
      setError(getApiError(err, 'Failed to save product.'));
    } finally {
      setSaving(false);
    }
  };

  const handleSetPrimary = async (imageId) => {
    try {
      const { data } = await api.put(`/admin/products/${id}/images/${imageId}/primary`);
      setExistingImages(data.product.images || []);
      showToast('Primary photo updated');
    } catch (err) {
      showToast(getApiError(err, 'Failed to set primary image'), 'error');
    }
  };

  const handleDeleteImage = async (imageId) => {
    try {
      const { data } = await api.delete(`/admin/products/${id}/images/${imageId}`);
      setExistingImages(data.product.images || []);
      showToast('Photo removed');
    } catch (err) {
      showToast(getApiError(err, 'Failed to delete image'), 'error');
    }
  };

  if (loading) return <div className="skeleton" style={{ height: 360 }} />;

  return (
    <div className="fade-in-up" style={{ maxWidth: 740, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div>
        <Link to="/admin/products" style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
          ← Back to Products
        </Link>
        <h1 className="heading-lg" style={{ marginTop: '0.2rem' }}>
          {isEdit ? 'Edit Product' : 'Add New Product'}
        </h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="surface-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="form-field">
          <label className="form-label" htmlFor="prod-name">Product Name</label>
          <input
            id="prod-name"
            type="text"
            className="input"
            placeholder="e.g. Crimson Paper Rose Bouquet"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.85rem' }}>
          <div className="form-field">
            <label className="form-label" htmlFor="prod-cat">Category</label>
            <select
              id="prod-cat"
              className="select"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Uncategorized</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="prod-price">Price (ETB)</label>
            <input
              id="prod-price"
              type="number"
              min="0"
              step="0.5"
              className="input"
              placeholder="80"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="prod-stock">Stock Quantity</label>
            <input
              id="prod-stock"
              type="number"
              min="0"
              className="input"
              value={stockQuantity}
              onChange={(e) => setStockQuantity(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="prod-desc">Description</label>
          <textarea
            id="prod-desc"
            className="textarea"
            rows={4}
            placeholder="Describe paper texture, gift packaging, size, or occasion..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        {/* Feature Toggles */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.75rem' }}>
          <label className="kraft-card" style={{ padding: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
            <span style={{ fontWeight: 600, fontSize: '0.86rem' }}>Custom Orderable</span>
            <input
              type="checkbox"
              checked={isCustomOrderable}
              onChange={(e) => setIsCustomOrderable(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: 'var(--primary)' }}
            />
          </label>

          <label className="kraft-card" style={{ padding: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
            <span style={{ fontWeight: 600, fontSize: '0.86rem' }}>Featured on Home</span>
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: 'var(--primary)' }}
            />
          </label>

          <label className="kraft-card" style={{ padding: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
            <span style={{ fontWeight: 600, fontSize: '0.86rem' }}>Visible (Active)</span>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: 'var(--primary)' }}
            />
          </label>
        </div>

        {/* Existing Media (Edit mode) */}
        {isEdit && existingImages.length > 0 && (
          <div>
            <span className="form-label" style={{ marginBottom: '0.45rem' }}>Uploaded Photos &amp; Videos</span>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {existingImages.map((media) => {
                const isVideo = isVideoMedia(media);
                return (
                  <div
                    key={media.id}
                    className="surface-card"
                    style={{ padding: '0.4rem', width: 132, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}
                  >
                    {isVideo ? (
                      <video
                        src={resolveImageUrl(media.image_url)}
                        controls
                        muted
                        preload="metadata"
                        style={{ width: '100%', height: 96, objectFit: 'cover', borderRadius: 'var(--radius-sm)', backgroundColor: '#12100e' }}
                      />
                    ) : (
                      <img
                        src={resolveImageUrl(media.image_url)}
                        alt="Product"
                        style={{ width: '100%', height: 96, objectFit: 'cover', borderRadius: 'var(--radius-sm)' }}
                      />
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem' }}>
                      {isVideo ? (
                        <span className="badge badge-kraft">Video</span>
                      ) : media.is_primary ? (
                        <span className="badge badge-sage">Primary</span>
                      ) : (
                        <button type="button" onClick={() => handleSetPrimary(media.id)} style={{ color: 'var(--primary)', fontWeight: 600 }}>
                          Set Main
                        </button>
                      )}
                      <button type="button" onClick={() => handleDeleteImage(media.id)} style={{ color: 'var(--error)' }}>
                        ✕
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Upload New Images & Videos */}
        <div className="form-field">
          <label className="form-label" htmlFor="prod-images">
            <span>{isEdit ? 'Upload More Photos or Videos' : 'Product Photos & Videos (JPG, PNG, WEBP, MP4, WEBM, MOV)'}</span>
            <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>Up to 8 files · max 50MB each</span>
          </label>
          <input
            id="prod-images"
            type="file"
            accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
            multiple
            className="input"
            onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
          />
          {filePreviews.length > 0 && (
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
              {filePreviews.map((item, idx) => (
                <div
                  key={`${item.file.name}-${idx}`}
                  className="surface-card"
                  style={{ padding: '0.4rem', width: 132, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}
                >
                  {item.isVideo ? (
                    <video
                      src={item.url}
                      muted
                      controls
                      preload="metadata"
                      style={{ width: '100%', height: 90, objectFit: 'cover', borderRadius: 'var(--radius-sm)', backgroundColor: '#12100e' }}
                    />
                  ) : (
                    <img
                      src={item.url}
                      alt={item.file.name}
                      style={{ width: '100%', height: 90, objectFit: 'cover', borderRadius: 'var(--radius-sm)' }}
                    />
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem' }}>
                    <span className={`badge ${item.isVideo ? 'badge-kraft' : 'badge-sage'}`}>
                      {item.isVideo ? 'Video' : 'Photo'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedFiles((prev) => prev.filter((_, i) => i !== idx))}
                      style={{ color: 'var(--error)' }}
                      aria-label={`Remove ${item.file.name}`}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'flex-end', paddingTop: '0.5rem' }}>
          <Link to="/admin/products" className="btn btn-secondary">Cancel</Link>
          <button type="submit" className="btn btn-primary-deep" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
