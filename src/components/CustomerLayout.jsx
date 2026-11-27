import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { storeConfig } from '../config/storeConfig';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

export default function CustomerLayout() {
  const { user } = useAuth();
  const { totalCount } = useCart();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const initial = user?.full_name ? user.full_name.trim().charAt(0).toUpperCase() : '';

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-link">
            <BrandLogo size={40} />
            <div className="brand-text">
              <span className="brand-name">{storeConfig.brandName}</span>
              <span className="brand-sub">
                <span className="pulse-dot" />
                {storeConfig.tagline}
              </span>
            </div>
          </Link>

          <nav className="desktop-nav" aria-label="Primary Navigation">
            <NavLink to="/" end className={({ isActive }) => `desktop-nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/products" className={({ isActive }) => `desktop-nav-link ${isActive ? 'active' : ''}`}>
              Shop Catalog
            </NavLink>
            <NavLink to="/orders" className={({ isActive }) => `desktop-nav-link ${isActive ? 'active' : ''}`}>
              My Orders
            </NavLink>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={() => navigate('/products')}
              aria-label="Search Catalog"
              title="Search Catalog"
            >
              <span className="material-symbols-outlined">search</span>
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              <span className="material-symbols-outlined">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            <Link to="/cart" className="icon-btn header-cart-btn" aria-label="Shopping Cart">
              <span className="material-symbols-outlined">shopping_bag</span>
              {totalCount > 0 && <span className="count-badge">{totalCount}</span>}
            </Link>

            {user ? (
              <Link to={user.role === 'admin' ? '/admin/dashboard' : '/profile'} className="profile-pill">
                <span className="profile-avatar">{initial || 'U'}</span>
                <span className="hide-xs">{user.full_name.split(' ')[0]}</span>
              </Link>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="main-content container">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <div className="brand-link" style={{ marginBottom: '0.5rem' }}>
              <BrandLogo size={44} />
              <span className="brand-name">{storeConfig.brandName}</span>
            </div>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: 360 }}>
              Handcrafted paper flowers, origami planes, and heartfelt student gifts folded fresh on campus.
              Free campus delivery · Cash on delivery.
            </p>
          </div>

          <div>
            <p className="label-caps" style={{ color: 'var(--text-muted)', marginTop: 0 }}>Explore</p>
            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/products">Catalog</Link>
              <Link to="/cart">Cart</Link>
              <Link to="/orders">Orders</Link>
              <Link to="/profile">Profile</Link>
            </div>
          </div>

          <div>
            <p className="label-caps" style={{ color: 'var(--text-muted)', marginTop: 0 }}>Campus Support</p>
            <div className="footer-links">
              <a href={storeConfig.phoneHref}>{storeConfig.phoneDisplay}</a>
              <a href={storeConfig.telegramUrl} target="_blank" rel="noopener noreferrer">
                Telegram ({storeConfig.telegramHandle})
              </a>
              <a href={storeConfig.whatsappUrl} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </footer>

      <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
        <div className="mobile-bottom-inner">
          <NavLink to="/" end className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}>
            <span className="material-symbols-outlined">home</span>
            <span>Home</span>
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}>
            <span className="material-symbols-outlined">storefront</span>
            <span>Shop</span>
          </NavLink>
          <NavLink to="/cart" className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}>
            <span className="tab-icon-wrap">
              <span className="material-symbols-outlined">shopping_bag</span>
              {totalCount > 0 && <span className="count-badge">{totalCount}</span>}
            </span>
            <span>Cart</span>
          </NavLink>
          <NavLink to="/orders" className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}>
            <span className="material-symbols-outlined">local_shipping</span>
            <span>Orders</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
