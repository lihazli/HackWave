import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location         = useLocation();
  const navigate         = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const navLinks = [
    { path: '/dashboard',   label: '[ DASHBOARD ]' },
    { path: '/report',      label: '[ REPORT THREAT ]' },
    { path: '/leaderboard', label: '[ LEADERBOARD ]' },
  ];

  return (
    <nav style={{ background: '#0d1117', borderBottom: '1px solid #00ff9d33' }} className="sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* Logo */}
        <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <span style={{ fontSize: '1.5rem' }}>🛡️</span>
          <span className="neon-glow" style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.25rem', fontWeight: '800', color: '#00ff9d' }}>
            GuardIQ
          </span>
        </Link>

        {/* Nav links */}
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                style={{
                  color: location.pathname === link.path ? '#00ff9d' : '#64748b',
                  fontSize: '0.72rem',
                  letterSpacing: '0.05em',
                  textDecoration: 'none',
                  transition: 'color 0.2s',
                }}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}

        {/* User info + logout */}
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ color: '#00ff9d', fontSize: '0.8rem' }}>{user.username}</div>
              <div style={{ color: '#64748b', fontSize: '0.68rem' }}>⚡ {user.shieldPoints || 0} pts</div>
            </div>
            <button
              onClick={handleLogout}
              style={{
                color: '#64748b', fontSize: '0.72rem', background: 'none',
                border: '1px solid #1e2a3a', padding: '6px 14px', borderRadius: '6px',
                cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
              }}
            >
              LOGOUT
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
