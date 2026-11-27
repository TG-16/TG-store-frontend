import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { storeConfig } from '../config/storeConfig';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';

export default function AdminLayout() {
  const { logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    let active = true;
    api
      .get('/admin/dashboard/stats')
      .then(({ data }) => {
        if (active) setPendingCount(data?.stats?.pending_orders || 0);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const navItems = [
    { to: '/admin/dashboard', icon: 'dashboard', label: 'Overview' },
    { to: '/admin/orders', icon: 'receipt_long', label: 'Orders', badge: pendingCount },
    { to: '/admin/products', icon: 'inventory_2', label: 'Products' },
    { to: '/admin/promos', icon: 'loyalty', label: 'Promos' },
    { to: '/admin/customers', icon: 'group', label: 'Customers' },
    { to: '/admin/categories', icon: 'category', label: 'Categories' }
  ];

  return (
    <div className="admin-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/admin/dashboard" className="brand-link">
            <BrandLogo size={40} />
            <div className="brand-text">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span className="brand-name" style={{ color: 'var(--primary)' }}>
                  {storeConfig.brandName}
                </span>
                <span className="badge badge-primary" style={{ textTransform: 'uppercase' }}>
                  Admin
                </span>
              </div>
              <span className="brand-sub">
                <span className="pulse-dot" />
                Campus Operations Live
              </span>
            </div>
          </Link>

          <div className="header-actions">
            <Link to="/" className="btn btn-secondary btn-sm" title="View Customer Store">
              <span className="material-symbols-outlined" style={{ fontSize: 17 }}>storefront</span>
              <span>Store</span>
            </Link>
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label="Toggle Theme"
              title="Toggle Light / Dark Mode"
            >
              <span className="material-symbols-outlined">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={handleLogout}
              aria-label="Sign Out"
              title="Sign Out"
            >
              <span className="material-symbols-outlined">logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="admin-body">
        <aside className="admin-sidebar" aria-label="Admin Navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="admin-nav-left">
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </span>
              {item.badge > 0 && (
                <span className="badge badge-primary">{item.badge}</span>
              )}
            </NavLink>
          ))}
        </aside>

        <main className="admin-main">
          <div className="container">
            <Outlet />
          </div>
        </main>
      </div>

      <nav className="mobile-bottom-nav" aria-label="Admin Mobile Navigation">
        <div className="mobile-bottom-inner admin-tabs">
          <NavLink to="/admin/dashboard" className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}>
            <span className="material-symbols-outlined">dashboard</span>
            <span>Overview</span>
          </NavLink>
          <NavLink to="/admin/orders" className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}>
            <span className="tab-icon-wrap">
              <span className="material-symbols-outlined">receipt_long</span>
              {pendingCount > 0 && <span className="count-badge">{pendingCount}</span>}
            </span>
            <span>Orders</span>
          </NavLink>
          <NavLink to="/admin/products" className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}>
            <span className="material-symbols-outlined">inventory_2</span>
            <span>Products</span>
          </NavLink>
          <NavLink to="/admin/promos" className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}>
            <span className="material-symbols-outlined">loyalty</span>
            <span>Promos</span>
          </NavLink>
          <NavLink to="/admin/customers" className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}>
            <span className="material-symbols-outlined">group</span>
            <span>Manage</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
