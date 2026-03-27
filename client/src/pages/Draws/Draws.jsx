import { useState, useEffect } from 'react';
import * as api from '../../api';
import './Draws.css';

export default function Draws() {
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDraws().then(r => setDraws(r.data.draws)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const monthName = (m) => new Date(0, m - 1).toLocaleString('default', { month: 'long' });

  return (
    <div className="draws-page">
      <div className="container">
        <div className="page-header">
          <div className="section-tag" style={{ marginBottom: 'var(--space-4)' }}>🎱 Monthly Draws</div>
          <h1>Draw <span className="gradient-text">Results</span></h1>
          <p>Monthly draws run at end of each month. Match your Stableford scores against the drawn numbers to win.</p>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 200 }} />)}
          </div>
        ) : draws.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎱</div>
            <h3>No draws yet</h3>
            <p>The first monthly draw will be published soon. Subscribe to participate!</p>
          </div>
        ) : (
          <div className="draws-list">
            {draws.map(draw => (
              <div key={draw._id} className={`draw-result-card card ${draw.status === 'published' ? '' : 'pending'}`}>
                <div className="draw-result-header">
                  <div className="draw-header-left">
                    <h3>{monthName(draw.month)} {draw.year}</h3>
                    <span className={`badge ${draw.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                      {draw.status === 'published' ? 'Results Live' : 'Pending'}
                    </span>
                    <span className="badge badge-muted">{draw.drawType}</span>
                  </div>
                  <div className="draw-pool-info">
                    <span className="draw-pool-label">Total Prize Pool</span>
                    <strong className="draw-pool-amount gradient-text">£{((draw.prizePool?.total || 0) / 100).toFixed(2)}</strong>
                  </div>
                </div>

                {draw.drawNumbers?.length > 0 && (
                  <div className="draw-result-numbers">
                    <span className="draw-numbers-label">Drawn Numbers</span>
                    <div className="draw-numbers-row">
                      {draw.drawNumbers.map((n, i) => (
                        <div key={i} className={`draw-number-reveal draw-number ${i === 0 ? 'draw-number-gold' : ''}`}
                          style={{ animationDelay: `${i * 0.1}s` }}>
                          {n}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="draw-tiers">
                  {['5-match', '4-match', '3-match'].map(tier => {
                    const tierWinners = draw.winners?.filter(w => w.matchType === tier) || [];
                    const pool = tier === '5-match' ? draw.prizePool?.tier5 : tier === '4-match' ? draw.prizePool?.tier4 : draw.prizePool?.tier3;
                    return (
                      <div key={tier} className="draw-tier">
                        <div className="tier-header">
                          <span className="tier-label">{tier}</span>
                          <span className="tier-pool">£{((pool || 0) / 100).toFixed(2)}</span>
                        </div>
                        <div className="tier-winners">
                          {tierWinners.length === 0
                            ? <span className="no-winners">{draw.status === 'published' ? 'No winners' : '—'}</span>
                            : tierWinners.slice(0, 3).map((w, i) => (
                              <span key={i} className="winner-pill">
                                🏆 {w.user?.name || 'Winner'} · £{((w.prizeAmount || 0) / 100).toFixed(2)}
                              </span>
                            ))
                          }
                        </div>
                        {tier === '5-match' && draw.jackpotUnclaimed && (
                          <span className="jackpot-rollover">🔄 Jackpot rolling over to next month!</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="draw-footer">
                  <span>{draw.activeSubscribersAtDraw} participants</span>
                  {draw.publishedAt && <span>Published {new Date(draw.publishedAt).toLocaleDateString('en-GB')}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
