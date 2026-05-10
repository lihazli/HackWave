import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';

const RANK_COLORS = {
  'Rookie Guard':      '#64748b',
  'Cyber Scout':       '#00ff9d',
  'Threat Hunter':     '#0ff',
  'Shield Specialist': '#ff8800',
  'Security Champion': '#ffcc00',
  'Elite Defender':    '#ff4488',
};

const SEVERITY_CONFIG = {
  critical: { color: '#ff4444', icon: '🔴', label: 'CRITICAL' },
  high:     { color: '#ff8800', icon: '🟠', label: 'HIGH' },
  medium:   { color: '#ffcc00', icon: '🟡', label: 'MEDIUM' },
  low:      { color: '#00ff9d', icon: '🟢', label: 'LOW' },
  safe:     { color: '#0ff',    icon: '✅', label: 'SAFE' },
  unknown:  { color: '#64748b', icon: '❓', label: 'UNKNOWN' },
};

export default function Dashboard() {
  const { user, updateUser } = useAuth();
  const [reports, setReports] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reportsRes, profileRes] = await Promise.all([
          API.get('/threats/my-reports'),
          API.get('/auth/profile'),
        ]);
        setReports(reportsRes.data);
        setProfile(profileRes.data);
        updateUser(profileRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const rankColor = RANK_COLORS[profile?.rank] || '#00ff9d';

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 20px' }}>

      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.8rem', fontWeight: '700', color: '#e2e8f0' }}>
          COMMAND <span style={{ color: '#00ff9d' }}>CENTER</span>
        </h1>
        <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '4px' }}>
          Welcome back, <span style={{ color: '#00ff9d' }}>{profile?.username || user?.username}</span>
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>

        <div className="card neon-border" style={{ padding: '24px', textAlign: 'center' }}>
          <div className="neon-glow" style={{ fontSize: '2.5rem', fontWeight: '800', color: '#00ff9d', fontFamily: 'Syne, sans-serif' }}>
            {profile?.shieldPoints || 0}
          </div>
          <div style={{ color: '#64748b', fontSize: '0.7rem', letterSpacing: '0.1em', marginTop: '4px' }}>SHIELD POINTS</div>
        </div>

        <div className="card" style={{ padding: '24px', textAlign: 'center', border: `1px solid ${rankColor}44` }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '6px' }}>🏅</div>
          <div style={{ color: rankColor, fontSize: '1rem', fontWeight: '600', fontFamily: 'Syne, sans-serif' }}>
            {profile?.rank || 'Rookie Guard'}
          </div>
          <div style={{ color: '#64748b', fontSize: '0.7rem', letterSpacing: '0.1em', marginTop: '4px' }}>CURRENT RANK</div>
        </div>

        <div className="card" style={{ padding: '24px', textAlign: 'center', border: '1px solid #0ff4' }}>
          <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#0ff', fontFamily: 'Syne, sans-serif' }}>
            {profile?.reportsSubmitted || 0}
          </div>
          <div style={{ color: '#64748b', fontSize: '0.7rem', letterSpacing: '0.1em', marginTop: '4px' }}>REPORTS FILED</div>
        </div>

        <div className="card" style={{ padding: '24px', textAlign: 'center', border: '1px solid #ff880044' }}>
          <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#ff8800', fontFamily: 'Syne, sans-serif' }}>
            {profile?.correctReports || 0}
          </div>
          <div style={{ color: '#64748b', fontSize: '0.7rem', letterSpacing: '0.1em', marginTop: '4px' }}>THREATS CAUGHT</div>
        </div>
      </div>

      {/* Badges */}
      {profile?.badges?.length > 0 && (
        <div className="card" style={{ padding: '20px', marginBottom: '20px' }}>
          <p style={{ color: '#64748b', fontSize: '0.7rem', letterSpacing: '0.1em', marginBottom: '12px' }}>YOUR BADGES</p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {profile.badges.map(badge => (
              <span key={badge} style={{ background: '#00ff9d22', border: '1px solid #00ff9d', color: '#00ff9d', padding: '4px 14px', borderRadius: '20px', fontSize: '0.75rem' }}>
                🏆 {badge}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Quick action banner */}
      <div className="card neon-border animate-pulse-neon" style={{ padding: '22px 28px', marginBottom: '28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h3 style={{ color: '#00ff9d', fontFamily: 'Syne, sans-serif', fontSize: '1.1rem', fontWeight: '700' }}>
            Spotted Something Suspicious?
          </h3>
          <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '4px' }}>
            Report it instantly. Our AI will analyze and reward you.
          </p>
        </div>
        <Link to="/report" className="btn-neon" style={{ textDecoration: 'none' }}>
          ⚡ REPORT THREAT
        </Link>
      </div>

      {/* Recent reports */}
      <h2 style={{ color: '#64748b', fontSize: '0.75rem', letterSpacing: '0.1em', marginBottom: '14px' }}>RECENT REPORTS</h2>

      {loading ? (
        <div style={{ color: '#64748b', textAlign: 'center', padding: '40px' }}>[ LOADING... ]</div>
      ) : reports.length === 0 ? (
        <div className="card" style={{ padding: '40px', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
          No reports yet.{' '}
          <Link to="/report" style={{ color: '#00ff9d', textDecoration: 'none' }}>Submit your first threat report →</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {reports.map(report => {
            const sev = SEVERITY_CONFIG[report.severity] || SEVERITY_CONFIG.unknown;
            return (
              <div key={report._id} className="card" style={{ padding: '18px', borderLeft: `3px solid ${sev.color}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span>{sev.icon}</span>
                      <span style={{ color: sev.color, fontSize: '0.7rem', fontWeight: '600', letterSpacing: '0.1em' }}>{sev.label}</span>
                      <span style={{ color: '#1e2a3a' }}>•</span>
                      <span style={{ color: '#64748b', fontSize: '0.7rem', textTransform: 'uppercase' }}>
                        {report.threatCategory.replace('_', ' ')}
                      </span>
                    </div>
                    <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: '6px' }}>
                      {report.reportContent.length > 120 ? report.reportContent.slice(0, 120) + '...' : report.reportContent}
                    </p>
                    <p style={{ color: '#64748b', fontSize: '0.75rem', fontStyle: 'italic' }}>
                      {report.userFeedback?.slice(0, 100)}...
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: '#00ff9d', fontSize: '0.95rem', fontWeight: '700' }}>+{report.pointsAwarded} pts</div>
                    <div style={{ color: '#64748b', fontSize: '0.65rem', marginTop: '4px' }}>
                      {new Date(report.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
