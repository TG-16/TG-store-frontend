import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api, { getApiError } from '../../services/api';

export default function AdminSetup() {
  const { user, setupAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [statusLoading, setStatusLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [setupConfigured, setSetupConfigured] = useState(false);
  const [statusError, setStatusError] = useState('');

  const [setupKey, setSetupKey] = useState('');
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const checkSetupStatus = useCallback(async () => {
    setStatusLoading(true);
    setStatusError('');
    try {
      const { data } = await api.get('/auth/admin/setup-status');
      setNeedsSetup(Boolean(data.needsSetup));
      setSetupConfigured(Boolean(data.setupConfigured));
    } catch (err) {
      setStatusError(getApiError(err, 'Unable to reach server setup status endpoint.'));
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      navigate('/admin/dashboard', { replace: true });
      return;
    }
    checkSetupStatus();
  }, [user, navigate, checkSetupStatus]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await setupAdmin({
        setup_key: setupKey,
        full_name: fullName,
        phone_number: phoneNumber,
        password
      });
      showToast('Administrator account created! Welcome to TGstore.');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      const msg = getApiError(err, 'Could not complete admin setup.');
      setError(msg);
      if (err?.response?.status === 403 && msg.toLowerCase().includes('already exists')) {
        setNeedsSetup(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-wrapper fade-in-up" style={{ paddingTop: '2.5rem' }}>
      <div className="surface-card auth-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span className="badge badge-primary">First-Time Setup</span>
          <Link to="/admin/login" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Admin Sign In →
          </Link>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <BrandLogo size={52} />
          <div>
            <h1 className="heading-lg">TGstore Admin Setup</h1>
          </div>
        </div>
        <p style={{ margin: '-0.35rem 0 0', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Create the initial store administrator account using your server setup key.
        </p>

        {statusLoading && (
          <div className="skeleton" style={{ height: 140 }} />
        )}

        {!statusLoading && statusError && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <div className="alert alert-error">{statusError}</div>
            <button type="button" className="btn btn-outline btn-block" onClick={checkSetupStatus}>
              Retry Status Check
            </button>
          </div>
        )}

        {!statusLoading && !statusError && !needsSetup && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div className="alert alert-info">
              An administrator account is already registered. Initial setup is permanently disabled for security.
            </div>
            <Link to="/admin/login" className="btn btn-primary-deep btn-block" style={{ textAlign: 'center' }}>
              Go to Admin Sign In
            </Link>
          </div>
        )}

        {!statusLoading && !statusError && needsSetup && !setupConfigured && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div className="alert alert-info">
              <strong>Server setup key not set:</strong> Add <code>ADMIN_SETUP_KEY</code> to your backend environment
              variables and restart the Node.js server, then refresh this page.
            </div>
            <button type="button" className="btn btn-outline btn-block" onClick={checkSetupStatus}>
              Re-check Server Status
            </button>
          </div>
        )}

        {!statusLoading && !statusError && needsSetup && setupConfigured && (
          <>
            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div className="form-field">
                <label className="form-label" htmlFor="setup-key">Admin Setup Key</label>
                <input
                  id="setup-key"
                  type="password"
                  className="input"
                  placeholder="Enter ADMIN_SETUP_KEY from backend .env"
                  value={setupKey}
                  onChange={(e) => setSetupKey(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="setup-name">Admin Full Name</label>
                <input
                  id="setup-name"
                  type="text"
                  className="input"
                  placeholder="e.g. TGstore Owner"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  minLength={2}
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="setup-phone">Admin Phone Number</label>
                <input
                  id="setup-phone"
                  type="tel"
                  className="input"
                  placeholder="+251911000000"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                />
                <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                  Use a dedicated phone number different from customer accounts.
                </span>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="setup-password">Password (min 8 characters)</label>
                <input
                  id="setup-password"
                  type="password"
                  className="input"
                  placeholder="Choose a strong admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="setup-confirm">Confirm Password</label>
                <input
                  id="setup-confirm"
                  type="password"
                  className="input"
                  placeholder="Re-enter admin password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={8}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary-deep btn-block" disabled={submitting}>
                {submitting ? 'Creating Admin Account...' : 'Create Admin Account'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
