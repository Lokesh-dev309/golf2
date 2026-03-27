import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-orb orb-1" />
        <div className="auth-orb orb-2" />
      </div>
      <div className="auth-container">
        <div className="auth-card card">
          <div className="auth-header">
            <Link to="/" className="auth-logo">
              <span>⛳</span>
              <span>GolfCharity</span>
            </Link>
            <h1>Welcome back</h1>
            <p>Log in to your account to continue</p>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email Address</label>
              <input id="email" type="email" className="form-input" placeholder="you@example.com"
                value={form.email} onChange={e => setForm(p => ({...p, email: e.target.value}))} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <input id="password" type="password" className="form-input" placeholder="••••••••"
                value={form.password} onChange={e => setForm(p => ({...p, password: e.target.value}))} required />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading} id="login-submit-btn">
              {loading ? <><div className="spinner" style={{width:18,height:18}} /> Logging in...</> : 'Log In'}
            </button>
          </form>

          <div className="auth-divider"><span>Demo credentials</span></div>
          <div className="demo-creds">
            <div className="demo-cred" onClick={() => setForm({ email: 'player@golfcharity.com', password: 'Player@123456' })}>
              <strong>Player</strong>
              <span>player@golfcharity.com</span>
            </div>
            <div className="demo-cred" onClick={() => setForm({ email: 'admin@golfcharity.com', password: 'Admin@123456' })}>
              <strong>Admin</strong>
              <span>admin@golfcharity.com</span>
            </div>
          </div>

          <p className="auth-switch">Don't have an account? <Link to="/register">Get started free</Link></p>
        </div>
      </div>
    </div>
  );
}
