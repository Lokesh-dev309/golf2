import { useState, useEffect } from 'react';
import * as api from '../../api';

export default function DrawHistory() {
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDraws().then(r => setDraws(r.data.draws)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="dash-page-title">🎱 Draw History</h1>
      <p className="dash-subtitle">All published monthly draws. Your scores are automatically matched against drawn numbers.</p>
      {loading ? <div className="skeleton" style={{ height: 300 }} /> : draws.length === 0 ? (
        <div className="empty-state card"><div className="empty-state-icon">🎱</div><h3>No draws yet</h3><p>The first draw will appear here once published.</p></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {draws.map(draw => (
            <div key={draw._id} className="card">
              <div className="flex-between" style={{ marginBottom: 'var(--space-3)' }}>
                <h3 style={{ fontSize: '1rem', margin: 0 }}>
                  {new Date(0, draw.month - 1).toLocaleString('default', { month: 'long' })} {draw.year}
                </h3>
                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                  <span className={`badge ${draw.status === 'published' ? 'badge-success' : 'badge-warning'}`}>{draw.status}</span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--color-secondary)', fontWeight: 700 }}>
                    Pool: £{((draw.prizePool?.total || 0) / 100).toFixed(2)}
                  </span>
                </div>
              </div>
              {draw.drawNumbers?.length > 0 && (
                <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', marginBottom: 'var(--space-3)' }}>
                  {draw.drawNumbers.map((n, i) => <div key={i} className="draw-number" style={{ width: 44, height: 44, fontSize: '0.9rem' }}>{n}</div>)}
                </div>
              )}
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {draw.activeSubscribersAtDraw} participants · {draw.drawType} draw
                {draw.jackpotUnclaimed && <span style={{ color: 'var(--color-secondary)', marginLeft: 8 }}>🔄 Jackpot rolled over</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
