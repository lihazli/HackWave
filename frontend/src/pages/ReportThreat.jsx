import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api';

const SEVERITY_CONFIG = {
  critical: { color: '#ff4444', icon: '🔴', bg: '#ff444422', border: '#ff444488' },
  high:     { color: '#ff8800', icon: '🟠', bg: '#ff880022', border: '#ff880088' },
  medium:   { color: '#ffcc00', icon: '🟡', bg: '#ffcc0022', border: '#ffcc0088' },
  low:      { color: '#00ff9d', icon: '🟢', bg: '#00ff9d22', border: '#00ff9d88' },
  safe:     { color: '#0ff',    icon: '✅', bg: '#0ff2',     border: '#0ff8' },
  unknown:  { color: '#64748b', icon: '❓', bg: '#64748b22', border: '#64748b88' },
};

const EXAMPLES = [
  'I received an email from "paypal-support@gmail.com" asking me to verify my account by clicking a link.',
  'A pop-up appeared saying my computer is infected and I need to call a support number immediately.',
  'Someone on LinkedIn claiming to be from IT asked for my work login credentials via direct message.',
];

export default function ReportThreat() {
  const { user, updateUser } = useAuth();
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState(null);
  const [error,   setError]   = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() || content.length < 10) {
      setError('Please describe the threat in at least 10 characters.');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const { data } = await API.post('/threats/report', { reportContent: content });
      setResult(data);
      setContent('');
      updateUser({ ...user, shieldPoints: data.totalPoints, rank: data.rank, badges: data.badges });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to analyze threat. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const sev = result ? (SEVERITY_CONFIG[result.analysis?.severity] || SEVERITY_CONFIG.unknown) : null;

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto', padding: '32px 20px' }}>

      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.8rem', fontWeight: '700', color: '#e2e8f0' }}>
          THREAT <span style={{ color: '#00ff9d' }}>REPORT</span>
        </h1>
        <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '4px' }}>
          Describe the suspicious activity. Gemini AI will analyze it instantly.
        </p>
      </div>

      {/* Example prompts */}
      <div className="card" style={{ padding: '16px', marginBottom: '24px' }}>
        <p style={{ color: '#64748b', fontSize: '0.7rem', letterSpacing: '0.1em', marginBottom: '10px' }}>EXAMPLE REPORTS — click to use:</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {EXAMPLES.map((ex, i) => (
            <button
              key={i}
              onClick={() => setContent(ex)}
              style={{ background: '#0a0e1a', border: '1px solid #1e2a3a', color: '#64748b', padding: '10px 14px', borderRadius: '6px', textAlign: 'left', fontSize: '0.75rem', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s', lineHeight: '1.4' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#00ff9d44'; e.currentTarget.style.color = '#94a3b8'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#1e2a3a';   e.currentTarget.style.color = '#64748b'; }}
            >
              ↗ {ex}
            </button>
          ))}
        </div>
      </div>

      {/* Form */}
      {!result && (
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label>DESCRIBE THE THREAT</label>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="e.g. I received a suspicious email asking me to click a link and enter my credentials..."
              rows={6}
              required
              style={{ resize: 'vertical' }}
            />
            <div style={{ color: '#64748b', fontSize: '0.7rem', marginTop: '6px', textAlign: 'right' }}>
              {content.length} characters
            </div>
          </div>

          {error && (
            <div style={{ background: '#ff444422', border: '1px solid #ff4444', borderRadius: '6px', padding: '12px', color: '#ff6666', fontSize: '0.8rem', marginBottom: '16px' }}>
              ⚠️ {error}
            </div>
          )}

          <button type="submit" className="btn-neon" disabled={loading} style={{ width: '100%', padding: '14px', fontSize: '0.9rem' }}>
            {loading ? '⚙️ GEMINI AI ANALYZING...' : '⚡ SUBMIT FOR AI ANALYSIS'}
          </button>
        </form>
      )}

      {/* Loading dots */}
      {loading && (
        <div className="card" style={{ padding: '32px', marginTop: '24px', textAlign: 'center' }}>
          <div style={{ color: '#00ff9d', fontSize: '1rem', marginBottom: '8px' }}>🤖 Gemini AI Analyzing...</div>
          <div style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '16px' }}>Checking threat patterns and severity...</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '6px' }}>
            {[0,1,2,3,4].map(i => (
              <div key={i} style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00ff9d', animation: `pulse-neon 1s ${i * 0.2}s infinite` }} />
            ))}
          </div>
        </div>
      )}

      {/* Result card */}
      {result && sev && (
        <div>
          {/* Points banner */}
          <div style={{ background: '#00ff9d22', border: '1px solid #00ff9d', borderRadius: '10px', padding: '24px', textAlign: 'center', marginBottom: '16px' }}>
            <div className="neon-glow" style={{ fontSize: '2.2rem', fontWeight: '800', color: '#00ff9d', fontFamily: 'Syne, sans-serif' }}>
              +{result.pointsAwarded} SHIELD POINTS
            </div>
            <div style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: '6px' }}>
              Total: {result.totalPoints} pts &nbsp;•&nbsp; Rank: <span style={{ color: '#00ff9d' }}>{result.rank}</span>
            </div>
            {result.badges?.length > 0 && (
              <div style={{ marginTop: '12px', display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                {result.badges.map(b => (
                  <span key={b} style={{ background: '#00ff9d22', border: '1px solid #00ff9d', color: '#00ff9d', padding: '3px 12px', borderRadius: '20px', fontSize: '0.7rem' }}>
                    🏆 {b} UNLOCKED!
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* AI analysis */}
          <div className="card" style={{ padding: '24px', border: `1px solid ${sev.border}`, background: sev.bg }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
              <span style={{ fontSize: '1.6rem' }}>{sev.icon}</span>
              <div>
                <div style={{ color: sev.color, fontWeight: '700', fontSize: '1rem', fontFamily: 'Syne, sans-serif', letterSpacing: '0.05em' }}>
                  {result.analysis.severity?.toUpperCase()} SEVERITY
                </div>
                <div style={{ color: '#64748b', fontSize: '0.72rem', marginTop: '2px' }}>
                  Category: {result.analysis.threatCategory?.replace('_', ' ').toUpperCase()}
                  {result.analysis.isLegitimate && ' • ✅ Confirmed Real Threat'}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <p style={{ color: '#64748b', fontSize: '0.7rem', letterSpacing: '0.1em', marginBottom: '8px' }}>YOUR PERSONAL FEEDBACK:</p>
              <p style={{ color: '#e2e8f0', fontSize: '0.85rem', lineHeight: '1.7' }}>{result.analysis.userFeedback}</p>
            </div>

            <div style={{ borderTop: '1px solid #1e2a3a', paddingTop: '16px' }}>
              <p style={{ color: '#64748b', fontSize: '0.7rem', letterSpacing: '0.1em', marginBottom: '8px' }}>TECHNICAL NOTE (FOR IT TEAM):</p>
              <p style={{ color: '#94a3b8', fontSize: '0.8rem', lineHeight: '1.7', fontStyle: 'italic' }}>{result.analysis.aiAnalysis}</p>
            </div>
          </div>

          <button onClick={() => setResult(null)} className="btn-neon" style={{ width: '100%', marginTop: '16px' }}>
            SUBMIT ANOTHER REPORT
          </button>
        </div>
      )}
    </div>
  );
}
