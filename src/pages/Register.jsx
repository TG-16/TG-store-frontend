import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiError } from '../services/api';

export default function Register() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dormBlockRoom, setDormBlockRoom] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({
        full_name: fullName.trim(),
        phone_number: phoneNumber.trim(),
        dorm_block_room: dormBlockRoom.trim() || null,
        password
      });
      showToast('Account created! Welcome to TGstore.');
      navigate(redirect);
    } catch (err) {
      setError(getApiError(err, 'Could not create account.'));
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
            <span className="label-caps" style={{ color: 'var(--primary)' }}>Join TGstore</span>
            <h1 className="heading-lg" style={{ marginTop: '0.1rem' }}>Create Account</h1>
          </div>
        </div>
        <p style={{ margin: '-0.35rem 0 0', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Quick sign-up using your phone number. You can add your dorm room now or later at checkout.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div className="form-field">
            <label className="form-label" htmlFor="reg-name">Full Name</label>
            <input
              id="reg-name"
              type="text"
              className="input"
              placeholder="e.g. Selamawit Kebede"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="reg-phone">Phone Number</label>
            <input
              id="reg-phone"
              type="tel"
              className="input"
              placeholder="e.g. +251912345678"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="reg-dorm">
              <span>University Dorm / Block / Room</span>
              <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>Optional</span>
            </label>
            <input
              id="reg-dorm"
              type="text"
              className="input"
              placeholder="e.g. Main Campus, Block 14, Room 208"
              value={dormBlockRoom}
              onChange={(e) => setDormBlockRoom(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="reg-pass">Password (min 6 characters)</label>
            <input
              id="reg-pass"
              type="password"
              className="input"
              placeholder="Choose a password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link
            to={`/login${redirect !== '/' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
            style={{ color: 'var(--primary)', fontWeight: 700 }}
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
