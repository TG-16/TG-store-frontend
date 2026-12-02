import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { resolveCountdownTarget, resolveImageUrl, storeConfig } from '../config/storeConfig';
import api from '../services/api';

function useCountdown(targetDate, daysFallback, autoRepeat = false) {
  const hasValidTargetDate = Boolean(targetDate && !Number.isNaN(Date.parse(targetDate)));
  const [fallbackTarget] = useState(() =>
    resolveCountdownTarget(null, daysFallback, Date.now(), autoRepeat)
  );

  const computeRemaining = useCallback(() => {
    const now = Date.now();
    const targetTime = hasValidTargetDate
      ? resolveCountdownTarget(targetDate, daysFallback, now, autoRepeat)
      : fallbackTarget;
    return Math.max(0, targetTime - now);
  }, [hasValidTargetDate, targetDate, daysFallback, autoRepeat, fallbackTarget]);

  const [remaining, setRemaining] = useState(computeRemaining);

  useEffect(() => {
    const tick = () => setRemaining(computeRemaining());
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, [computeRemaining]);

  const totalMins = Math.ceil(remaining / 60000);
  const days = Math.floor(totalMins / (60 * 24));
  const hours = Math.floor((totalMins % (60 * 24)) / 60);
  const mins = totalMins % 60;
  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    mins: String(mins).padStart(2, '0'),
    isExpired: remaining === 0
  };
}

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCat, setSelectedCat] = useState('all');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const countdown = useCountdown(
    storeConfig.occasionBanner.targetDate,
    storeConfig.occasionBanner.daysAheadFallback,
    storeConfig.occasionBanner.autoRepeat
  );

  useEffect(() => {
    Promise.all([api.get('/categories'), api.get('/products')])
      .then(([catRes, prodRes]) => {
        setCategories(catRes.data.categories || []);
        setProducts(prodRes.data.products || []);
      })
      .catch((err) => console.error('Home load error', err))
      .finally(() => setLoading(false));
  }, []);

  const displayedProducts = products
    .filter((p) => {
      if (selectedCat === 'all') return p.is_featured || products.length <= 6;
      if (selectedCat === 'custom') return p.is_custom_orderable;
      return p.category_slug === selectedCat;
    })
    .slice(0, 8);

  return (
    <div className="fade-in-up">
      {/* Campus Notice Ribbon */}
      <div className="notice-ribbon">
        <span className="material-symbols-outlined material-filled" style={{ fontSize: 18, color: 'var(--secondary)' }}>
          local_shipping
        </span>
        <span>Free Delivery to Dorms &amp; Campus Blocks · Cash on Delivery</span>
      </div>

      {/* Editorial Hero */}
      <section className="hero-card">
        <div className="hero-media">
          <img src={resolveImageUrl(storeConfig.hero.image)} alt={storeConfig.hero.title} />
          <div className="hero-overlay">
            <span className="hero-price-pill">{storeConfig.hero.startingPrice}</span>
            <div>
              <span className="label-caps" style={{ opacity: 0.9 }}>{storeConfig.hero.badge}</span>
              <h1 className="heading-lg" style={{ color: '#ffffff', marginTop: '0.2rem' }}>
                {storeConfig.hero.title}
              </h1>
            </div>
          </div>
        </div>
        <div className="hero-body">
          <p className="hero-desc">{storeConfig.hero.subtitle}</p>
          <Link to="/products" className="btn btn-primary" style={{ flexShrink: 0 }}>
            <span>Browse Catalog</span>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
          </Link>
        </div>
      </section>

      {/* Category Filter Pills */}
      <section className="chip-row" aria-label="Product Categories">
        <button
          type="button"
          className={`chip ${selectedCat === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedCat('all')}
        >
          All Featured
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`chip ${selectedCat === cat.slug ? 'active' : ''}`}
            onClick={() => setSelectedCat(cat.slug)}
          >
            {cat.name}
          </button>
        ))}
      </section>

      {/* Featured Works Grid */}
      <section>
        <div className="section-head">
          <h2 className="heading-md">
            {selectedCat === 'all'
              ? 'Featured Works'
              : categories.find((c) => c.slug === selectedCat)?.name || 'Catalog'}
          </h2>
          <Link to={selectedCat === 'all' ? '/products' : `/products?category=${selectedCat}`} className="section-meta">
            View All ({displayedProducts.length}) →
          </Link>
        </div>

        {loading ? (
          <div className="product-grid">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="skeleton" style={{ height: 260 }} />
            ))}
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="surface-card empty-state">
            <div className="empty-icon">
              <span className="material-symbols-outlined">inventory_2</span>
            </div>
            <p style={{ margin: 0, fontWeight: 600 }}>No items in this category yet</p>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedCat('all')}>
              Show Featured Items
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Special Occasions Banner */}
      {!(storeConfig.occasionBanner.hideWhenExpired && countdown.isExpired) && (
        <section className="occasion-banner">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="label-caps" style={{ color: 'var(--primary)' }}>
              {storeConfig.occasionBanner.badge}
            </span>
            <span className="material-symbols-outlined material-filled" style={{ color: 'var(--primary)' }}>
              favorite
            </span>
          </div>

          <div>
            <h2 className="heading-md">{storeConfig.occasionBanner.title}</h2>
            <p style={{ margin: '0.3rem 0 0', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              {storeConfig.occasionBanner.subtitle}
            </p>
          </div>

          <div className="countdown-grid" aria-label="Next holiday batch countdown">
            <div className="countdown-cell">
              <span className="countdown-val">{countdown.days}</span>
              <span className="countdown-lbl">Days</span>
            </div>
            <div className="countdown-cell">
              <span className="countdown-val">{countdown.hours}</span>
              <span className="countdown-lbl">Hours</span>
            </div>
            <div className="countdown-cell">
              <span className="countdown-val">{countdown.mins}</span>
              <span className="countdown-lbl">Mins</span>
            </div>
          </div>

          <div>
            <button
              type="button"
              className="btn btn-sage"
              onClick={() => navigate(`/products?category=${storeConfig.occasionBanner.targetCategory}`)}
            >
              <span>{storeConfig.occasionBanner.ctaLabel}</span>
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>celebration</span>
            </button>
          </div>
        </section>
      )}

      {/* Direct Campus Contact Card */}
      <section className="contact-box">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              backgroundColor: 'var(--secondary-soft)',
              color: 'var(--on-secondary-soft)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <span className="material-symbols-outlined">support_agent</span>
          </div>
          <div>
            <h3 className="heading-sm" style={{ fontFamily: 'var(--font-sans)' }}>
              Need Custom Folding or Dorm Delivery Help?
            </h3>
            <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--secondary)' }}>
              Direct student support · We call to confirm every order
            </p>
          </div>
        </div>

        <div className="contact-actions">
          <a href={storeConfig.phoneHref} className="btn btn-secondary">
            <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>call</span>
            <span>Call ({storeConfig.phoneDisplay})</span>
          </a>
          <a
            href={storeConfig.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
          >
            <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>send</span>
            <span>Telegram</span>
          </a>
          <a
            href={storeConfig.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
          >
            <span className="material-symbols-outlined" style={{ color: 'var(--secondary)' }}>chat</span>
            <span>WhatsApp</span>
          </a>
        </div>
      </section>
    </div>
  );
}
