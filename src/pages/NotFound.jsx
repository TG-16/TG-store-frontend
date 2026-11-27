import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="surface-card empty-state fade-in-up" style={{ maxWidth: 460, margin: '3rem auto' }}>
      <div className="empty-icon">
        <span className="material-symbols-outlined">explore_off</span>
      </div>
      <h1 className="heading-lg">Page not found</h1>
      <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
        The page you&apos;re looking for might have been moved or folded away.
      </p>
      <Link to="/" className="btn btn-primary">Return Home</Link>
    </div>
  );
}
