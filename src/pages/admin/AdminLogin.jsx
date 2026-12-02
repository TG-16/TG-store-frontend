import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api, { getApiError } from '../../services/api';

export default function AdminLogin() {
  const { adminLogin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/admin/dashboard';

  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);

  useEffect(() => {
    let active = true;
    api.get('/auth/admin/setup-status')
      .then(({ data }) => {
        if (active && data?.needsSetup) {
          setNeedsSetup(true);
        }
      })
      .catch(() => {
        // Non-blocking check
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await adminLogin(phoneNumber, password);
      showToast('Signed in to TGstore Admin');
      navigate(redirect);
    } catch (err) {
      setError(getApiError(err, 'Invalid admin credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-wrapper fade-in-up" style={{ paddingTop: '2.5rem' }}>
      <div className="surface-card auth-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span className="badge badge-primary">Admin Operations</span>
          <Link to="/" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            ← Storefront
          </Link>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <BrandLogo size={52} />
          <div>
            <h1 className="heading-lg">TGstore Admin</h1>
          </div>
        </div>
        <p style={{ margin: '-0.35rem 0 0', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Sign in with your administrator credentials to manage orders, products, and promo codes.
        </p>

        {needsSetup && (
          <div className="alert alert-info" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <span>No administrator account exists on this server yet.</span>
            <Link to="/admin/setup" style={{ fontWeight: 700, textDecoration: 'underline', color: 'inherit' }}>
              Complete First-Time Admin Setup →
            </Link>
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div className="form-field">
            <label className="form-label" htmlFor="admin-phone">Admin Phone</label>
            <input
              id="admin-phone"
              type="tel"
              className="input"
              placeholder="+251911000000"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="admin-password">Admin Password</label>
            <input
              id="admin-password"
              type="password"
              className="input"
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary-deep btn-block" disabled={submitting}>
            {submitting ? 'Verifying...' : 'Sign In to Admin Panel'}
          </button>
        </form>
      </div>
    </div>
  );
}
