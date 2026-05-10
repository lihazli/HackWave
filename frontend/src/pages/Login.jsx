import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const departments = ['Engineering', 'HR', 'Finance', 'Marketing', 'Sales', 'Legal', 'Operations', 'IT Security'];

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm]             = useState({ username: '', email: '', password: '', department: 'Engineering' });
  const [error, setError]           = useState('');
  const [loading, setLoading]       = useState(false);
  const { login, register }         = useAuth();
  const navigate                    = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isRegister) {
        await register(form.username, form.email, form.password, form.department);
      } else {
        await login(form.email, form.password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', background: '#0a0e1a' }}>

      {/* Grid background */}
      <div style={{ position: 'fixed', inset: 0, backgroundImage: 'linear-gradient(#00ff9d08 1px, transparent 1px), linear-gradient(90deg, #00ff9d08 1px, transparent 1px)', backgroundSize: '50px 50px', pointerEvents: 'none' }} />

      <div className="card neon-border" style={{ width: '100%', maxWidth: '420px', padding: '40px', position: 'relative', zIndex: 1 }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '52px', marginBottom: '12px' }}>🛡️</div>
          <h1 className="neon-glow" style={{ fontFamily: 'Syne, sans-serif', fontSize: '2.2rem', fontWeight: '800', color: '#00ff9d' }}>
            GuardIQ
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.72rem', marginTop: '6px', letterSpacing: '0.12em' }}>
            CYBER THREAT DEFENSE PLATFORM
          </p>
        </div>

        {/* Tab toggle */}
        <div style={{ display: 'flex', marginBottom: '24px', border: '1px solid #1e2a3a', borderRadius: '8px', overflow: 'hidden' }}>
          {['LOGIN', 'REGISTER'].map((tab, i) => (
            <button
              key={tab}
              onClick={() => { setIsRegister(i === 1); setError(''); }}
              style={{
                flex: 1, padding: '10px', border: 'none', cursor: 'pointer',
                fontFamily: 'inherit', fontSize: '0.75rem', letterSpacing: '0.1em',
                transition: 'all 0.3s',
                background: (i === 1) === isRegister ? '#00ff9d22' : 'transparent',
                color:      (i === 1) === isRegister ? '#00ff9d'   : '#64748b',
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div style={{ marginBottom: '16px' }}>
              <label>Username</label>
              <input type="text" placeholder="agent_zero" value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })} required={isRegister} />
            </div>
          )}

          <div style={{ marginBottom: '16px' }}>
            <label>Email</label>
            <input type="email" placeholder="you@company.com" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label>Password</label>
            <input type="password" placeholder="••••••••" value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} required />
          </div>

          {isRegister && (
            <div style={{ marginBottom: '16px' }}>
              <label>Department</label>
              <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          )}

          {error && (
            <div style={{ background: '#ff444422', border: '1px solid #ff4444', borderRadius: '6px', padding: '10px', color: '#ff6666', fontSize: '0.8rem', marginBottom: '16px' }}>
              ⚠️ {error}
            </div>
          )}

          <button type="submit" className="btn-neon" disabled={loading} style={{ width: '100%', marginTop: '8px', padding: '12px', fontSize: '0.85rem' }}>
            {loading
              ? '[ AUTHENTICATING... ]'
              : isRegister ? '[ CREATE ACCOUNT ]' : '[ ACCESS SYSTEM ]'}
          </button>
        </form>
      </div>
    </div>
  );
}
