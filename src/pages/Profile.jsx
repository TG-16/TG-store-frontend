import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import api, { getApiError } from '../services/api';

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone_number || '');
  const [dormBlockRoom, setDormBlockRoom] = useState(user?.dorm_block_room || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put('/profile', {
        full_name: fullName,
        phone_number: phoneNumber,
        dorm_block_room: dormBlockRoom
      });
      setUser(data.user);
      showToast('Profile saved! Future orders will auto-fill this info.');
    } catch (err) {
      showToast(getApiError(err, 'Failed to update profile'), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await api.put('/profile/password', {
        current_password: currentPassword,
        new_password: newPassword
      });
      setCurrentPassword('');
      setNewPassword('');
      showToast('Password updated!');
    } catch (err) {
      showToast(getApiError(err, 'Could not change password'), 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
    showToast('Signed out');
  };

  return (
    <div className="fade-in-up" style={{ maxWidth: 740, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <span className="label-caps" style={{ color: 'var(--primary)' }}>Student Profile</span>
          <h1 className="heading-lg">{user?.full_name}</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link to="/orders" className="btn btn-secondary btn-sm">My Orders</Link>
          <button type="button" className="btn btn-danger btn-sm" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </div>

      {/* Appearance Switch */}
      <section className="surface-card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <strong style={{ display: 'block' }}>Appearance Mode</strong>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Currently using {theme === 'dark' ? 'Warm Espresso Dark' : 'Warm Alabaster Light'} theme
          </span>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={toggleTheme}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
            {theme === 'dark' ? 'light_mode' : 'dark_mode'}
          </span>
          <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </section>

      {/* Profile Info Form */}
      <form onSubmit={handleSaveProfile} className="surface-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        <h2 className="heading-sm">Personal &amp; Campus Dorm Details</h2>

        <div className="form-field">
          <label className="form-label" htmlFor="prof-name">Full Name</label>
          <input
            id="prof-name"
            type="text"
            className="input"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="prof-phone">Phone Number</label>
          <input
            id="prof-phone"
            type="tel"
            className="input"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="prof-dorm">Default Dorm / Block / Room</label>
          <input
            id="prof-dorm"
            type="text"
            className="input"
            placeholder="e.g. Main Campus, Block 14, Room 208"
            value={dormBlockRoom}
            onChange={(e) => setDormBlockRoom(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={savingProfile}>
          {savingProfile ? 'Saving...' : 'Save Profile'}
        </button>
      </form>

      {/* Change Password */}
      <form onSubmit={handlePasswordChange} className="surface-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        <h2 className="heading-sm">Change Password</h2>

        <div className="form-field">
          <label className="form-label" htmlFor="curr-pass">Current Password</label>
          <input
            id="curr-pass"
            type="password"
            className="input"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="new-pass">New Password (min 6 characters)</label>
          <input
            id="new-pass"
            type="password"
            className="input"
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn btn-secondary" style={{ alignSelf: 'flex-start' }} disabled={savingPassword}>
          {savingPassword ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
