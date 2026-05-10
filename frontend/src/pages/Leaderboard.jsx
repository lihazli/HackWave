import { useState, useEffect } from 'react';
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

const MEDAL = ['🥇', '🥈', '🥉'];

export default function Leaderboard() {
  const { user }            = useAuth();
  const [users, setUsers]   = useState([]);
  const [depts, setDepts]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, deptsRes] = await Promise.all([
          API.get('/leaderboard'),
          API.get('/leaderboard/departments'),
        ]);
        setUsers(usersRes.data);
        setDepts(deptsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '32px 20px' }}>

      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.8rem', fontWeight: '700', color: '#e2e8f0' }}>
          SHIELD <span style={{ color: '#00ff9d' }}>LEADERBOARD</span>
        </h1>
        <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '4px' }}>Top defenders ranked by shield points</p>
      </div>

      {loading ? (
        <div style={{ color: '#64748b', textAlign: 'center', padding: '60px' }}>[ LOADING RANKINGS... ]</div>
      ) : (
        <>
          {/* Individual rankings */}
          <h2 style={{ color: '#64748b', fontSize: '0.75rem', letterSpacing: '0.1em', marginBottom: '14px' }}>TOP AGENTS</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '36px' }}>
            {users.map((u, index) => {
              const rankColor    = RANK_COLORS[u.rank] || '#64748b';
              const isCurrentUser = u.username === user?.username;
              return (
                <div
                  key={u._id}
                  className="card"
                  style={{
                    padding: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    border:     isCurrentUser ? '1px solid #00ff9d66' : '1px solid #1e2a3a',
                    background: isCurrentUser ? '#00ff9d08' : '#111827',
                  }}
                >
                  <div style={{ minWidth: '44px', textAlign: 'center', fontSize: index < 3 ? '1.6rem' : '0.85rem', color: '#64748b', fontFamily: 'Syne, sans-serif', fontWeight: '700' }}>
                    {index < 3 ? MEDAL[index] : `#${index + 1}`}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ color: '#e2e8f0', fontWeight: '600', fontSize: '0.95rem', marginBottom: '4px' }}>
                      {u.username}
                      {isCurrentUser && <span style={{ color: '#00ff9d', fontSize: '0.7rem', marginLeft: '8px' }}>(YOU)</span>}
                    </div>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                      <span style={{ color: rankColor, fontSize: '0.7rem' }}>{u.rank}</span>
                      <span style={{ color: '#64748b', fontSize: '0.7rem' }}>• {u.department}</span>
                      <span style={{ color: '#64748b', fontSize: '0.7rem' }}>• {u.reportsSubmitted} reports</span>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: '#00ff9d', fontSize: '1.25rem', fontWeight: '800', fontFamily: 'Syne, sans-serif' }}>
                      {u.shieldPoints}
                    </div>
                    <div style={{ color: '#64748b', fontSize: '0.65rem' }}>SHIELD PTS</div>
                  </div>
                </div>
              );
            })}

            {users.length === 0 && (
              <div className="card" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                No agents on the board yet. Be the first to report a threat!
              </div>
            )}
          </div>

          {/* Department standings */}
          <h2 style={{ color: '#64748b', fontSize: '0.75rem', letterSpacing: '0.1em', marginBottom: '14px' }}>DEPARTMENT STANDINGS</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            {depts.map((dept, i) => (
              <div key={dept._id} className="card" style={{ padding: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ color: '#94a3b8', fontSize: '0.85rem', fontWeight: '600' }}>{dept._id}</span>
                  {i < 3 && <span style={{ fontSize: '1.2rem' }}>{MEDAL[i]}</span>}
                </div>
                <div style={{ color: '#00ff9d', fontSize: '1.4rem', fontWeight: '700', fontFamily: 'Syne, sans-serif' }}>
                  {dept.totalPoints}
                </div>
                <div style={{ color: '#64748b', fontSize: '0.7rem', marginTop: '4px' }}>
                  {dept.memberCount} member{dept.memberCount !== 1 ? 's' : ''} • {dept.totalReports} reports
                </div>
              </div>
            ))}

            {depts.length === 0 && (
              <div className="card" style={{ padding: '30px', textAlign: 'center', color: '#64748b', gridColumn: '1 / -1' }}>
                No department data yet.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
