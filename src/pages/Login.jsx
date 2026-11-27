import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiError } from '../services/api';

export default function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(phoneNumber, password);
      showToast(`Welcome back, ${loggedUser.full_name.split(' ')[0]}!`);
      if (loggedUser.role === 'admin' && redirect === '/') {
        navigate('/admin/dashboard');
      } else {
        navigate(redirect);
      }
    } catch (err) {
      setError(getApiError(err, 'Invalid phone number or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper fade-in-up">
      <div className="surface-card auth-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <BrandLogo size={52} />
          <div>
            <span className="label-caps" style={{ color: 'var(--primary)' }}>Student Account</span>
            <h1 className="heading-lg" style={{ marginTop: '0.1rem' }}>Welcome Back</h1>
          </div>
        </div>
        <p style={{ margin: '-0.35rem 0 0', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Sign in with your phone number to access your saved cart and order history.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div className="form-field">
            <label className="form-label" htmlFor="login-phone">Phone Number</label>
            <input
              id="login-phone"
              type="tel"
              className="input"
              placeholder="e.g. +251912345678"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className="input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          New to TGstore?{' '}
          <Link
            to={`/register${redirect !== '/' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
            style={{ color: 'var(--primary)', fontWeight: 700 }}
          >
            Create Student Account
          </Link>
        </div>

        <div className="kraft-card" style={{ padding: '0.75rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          <strong>Demo Student:</strong> <code>+251912345678</code> / <code>Student123</code>
        </div>
      </div>
    </div>
  );
}
