import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import * as api from '../../api';

export default function DashboardHome() {
  const { user } = useAuth();
  const [currentDraw, setCurrentDraw] = useState(null);
  const [subHistory, setSubHistory] = useState([]);

  useEffect(() => {
    api.getCurrentDraw().then(r => setCurrentDraw(r.data.draw)).catch(() => {});
    api.getSubHistory().then(r => setSubHistory(r.data.history || [])).catch(() => {});
  }, []);

  const expiry = user?.subscriptionExpiry ? new Date(user.subscriptionExpiry) : null;
  const daysLeft = expiry ? Math.max(0, Math.ceil((expiry - new Date()) / (1000 * 60 * 60 * 24))) : 0;

  const matchedNumbers = currentDraw?.drawNumbers && user?.scores?.length > 0
    ? user.scores.filter(s => currentDraw.drawNumbers.includes(s.value)).map(s => s.value)
    : [];

  return (
    <div>
      <h1 className="dash-page-title">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>

      {/* Stats Row */}
      <div className="grid grid-4 gap-4" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="stat-card">
          <div className="stat-label">Subscription</div>
          <div className="stat-value" style={{ fontSize: '1.2rem', marginTop: 'var(--space-2)' }}>
            {user?.subscriptionStatus === 'active'
              ? <span className="badge badge-success">Active — {user?.subscriptionPlan}</span>
              : <span className="badge badge-danger">Inactive</span>}
          </div>
          {expiry && user?.subscriptionStatus === 'active' && (
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
              {daysLeft} days remaining
            </span>
          )}
        </div>
        <div className="stat-card">
          <div className="stat-label">Scores Entered</div>
          <div className="stat-value gradient-text">{user?.scores?.length || 0}<span style={{ fontSize: '0.9rem', fontWeight: 400, color: 'var(--text-muted)' }}>/5</span></div>
          {user?.scores?.length < 5 && <span style={{ fontSize: '0.78rem', color: 'var(--color-warning)' }}>Add {5 - (user?.scores?.length || 0)} more to be draw-eligible</span>}
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Won</div>
          <div className="stat-value gradient-text-gold">£{((user?.totalWon || 0) / 100).toFixed(2)}</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{user?.paymentStatus === 'paid' ? 'Paid ✓' : user?.paymentStatus === 'pending' ? 'Payment pending' : 'No pending'}</span>
        </div>
        <div className="stat-card">
          <div className="stat-label">Charity</div>
          <div className="stat-value" style={{ fontSize: '0.9rem', marginTop: 'var(--space-2)' }}>
            {user?.selectedCharity?.name || '—'}
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{user?.charityPercentage || 10}% contribution</span>
        </div>
      </div>

      {/* Scores Preview */}
      <div className="grid grid-2 gap-6" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="card">
          <div className="flex-between" style={{ marginBottom: 'var(--space-4)' }}>
            <h3 style={{ fontSize: '1rem', margin: 0 }}>My Latest Scores</h3>
            <Link to="/dashboard/scores" className="btn btn-ghost btn-sm">Manage →</Link>
          </div>
          {!user?.scores?.length ? (
            <div className="empty-state" style={{ padding: 'var(--space-6) 0' }}>
              <p>No scores yet. Add your first Stableford score.</p>
              <Link to="/dashboard/scores" className="btn btn-primary btn-sm" style={{ marginTop: 'var(--space-3)' }}>Add Score</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {user.scores.map((s, i) => (
                <div key={s._id || i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>#{i + 1} · {new Date(s.date).toLocaleDateString('en-GB')}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="score-pill" style={{ padding: '4px 14px', fontSize: '0.95rem' }}>{s.value}</span>
                    {currentDraw?.drawNumbers?.includes(s.value) && <span className="badge badge-success">Match!</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Current Draw */}
        <div className="card">
          <h3 style={{ fontSize: '1rem', margin: '0 0 var(--space-4)' }}>Latest Draw</h3>
          {!currentDraw ? (
            <div className="empty-state" style={{ padding: 'var(--space-6) 0' }}>
              <p>No draw results published yet. Keep scoring!</p>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-4)' }}>
                <span style={{ fontWeight: 600 }}>{new Date(0, currentDraw.month - 1).toLocaleString('default', { month: 'long' })} {currentDraw.year}</span>
                <span className="badge badge-success">Published</span>
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', marginBottom: 'var(--space-4)' }}>
                {currentDraw.drawNumbers?.map((n, i) => (
                  <div key={i} className={`draw-number ${matchedNumbers.includes(n) ? 'draw-number-gold' : ''}`}
                    style={{ width: 48, height: 48, fontSize: '0.95rem' }}>
                    {n}
                  </div>
                ))}
              </div>
              {matchedNumbers.length > 0 ? (
                <div style={{ padding: '12px', background: 'rgba(16,185,129,0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(16,185,129,0.20)' }}>
                  <strong style={{ color: '#34D399', fontSize: '0.9rem' }}>🎉 You matched {matchedNumbers.length} number{matchedNumbers.length > 1 ? 's' : ''}!</strong>
                </div>
              ) : (
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {user?.scores?.length >= 5 ? 'No matches this draw. Better luck next month!' : 'Enter 5 scores to be draw-eligible.'}
                </p>
              )}
              <Link to="/draws" className="btn btn-outline btn-sm btn-full" style={{ marginTop: 'var(--space-4)' }}>Full Draw Results →</Link>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 style={{ fontSize: '1rem', margin: '0 0 var(--space-4)' }}>Quick Actions</h3>
        <div className="dash-quick-actions" style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <Link to="/dashboard/scores" className="btn btn-primary btn-sm" id="dash-add-score-btn">⛳ Add Score</Link>
          <Link to="/dashboard/charity" className="btn btn-charity btn-sm" id="dash-charity-btn">{user?.selectedCharity ? '❤️ Change Charity' : '❤️ Choose Charity'}</Link>
          <Link to="/draws" className="btn btn-outline btn-sm">🎱 View Draws</Link>
          {user?.subscriptionStatus !== 'active' && <Link to="/pricing" className="btn btn-gold btn-sm">💎 Subscribe</Link>}
        </div>
      </div>
    </div>
  );
}
