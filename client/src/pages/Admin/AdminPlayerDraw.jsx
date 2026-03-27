import { useState, useEffect, useCallback } from 'react';
import * as api from '../../api';

// ─── Utility ──────────────────────────────────────────────────────────────────
const statusColor = (status) => {
  if (status === 'active') return { bg: 'rgba(16,185,129,0.12)', color: '#10b981', border: 'rgba(16,185,129,0.25)' };
  if (status === 'trialing') return { bg: 'rgba(108,99,255,0.12)', color: '#a78bfa', border: 'rgba(108,99,255,0.25)' };
  if (status === 'cancelled') return { bg: 'rgba(239,68,68,0.12)', color: '#f87171', border: 'rgba(239,68,68,0.25)' };
  return { bg: 'rgba(148,163,184,0.12)', color: '#94a3b8', border: 'rgba(148,163,184,0.25)' };
};

const planBadge = (plan) => {
  if (plan === 'yearly') return { label: 'Yearly', color: '#fbbf24', bg: 'rgba(251,191,36,0.12)' };
  if (plan === 'monthly') return { label: 'Monthly', color: '#60a5fa', bg: 'rgba(96,165,250,0.12)' };
  return { label: 'None', color: '#94a3b8', bg: 'rgba(148,163,184,0.12)' };
};

function CountUp({ target, duration = 1200 }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const pct = Math.min(elapsed / duration, 1);
      setVal(parseFloat((target * pct).toFixed(2)));
      if (pct < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, duration]);
  return <>{val}</>;
}

// ─── Roulette Spinner ──────────────────────────────────────────────────────────
function RouletteSpinner({ target, running }) {
  const [display, setDisplay] = useState('--');
  useEffect(() => {
    if (!running && target === null) { setDisplay('--'); return; }
    if (running) {
      let i = 0;
      const iv = setInterval(() => {
        setDisplay((Math.random() * 45).toFixed(2));
        i++;
      }, 80);
      return () => clearInterval(iv);
    }
    setDisplay(target?.toFixed(2));
  }, [running, target]);

  return (
    <div style={{
      width: 140, height: 140, borderRadius: '50%',
      background: 'radial-gradient(circle at 35% 35%, rgba(108,99,255,0.35), rgba(108,99,255,0.05))',
      border: '3px solid rgba(108,99,255,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column',
      boxShadow: running ? '0 0 40px rgba(108,99,255,0.5)' : '0 0 20px rgba(108,99,255,0.2)',
      transition: 'box-shadow 0.4s ease',
      animation: running ? 'spin 1.5s linear infinite' : 'none',
    }}>
      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>Lucky #</div>
      <div style={{ fontSize: '1.8rem', fontWeight: 900, fontFamily: 'var(--font-heading)', color: 'var(--color-primary-light)', letterSpacing: -1 }}>
        {display}
      </div>
    </div>
  );
}

// ─── Player Bar ────────────────────────────────────────────────────────────────
function PlayerBar({ player, winner, maxAvg, randomNumber, highlight }) {
  const pct = maxAvg > 0 ? (player.averageScore / maxAvg) * 100 : 0;
  const isWinner = winner?._id === player._id;
  return (
    <div style={{
      padding: '12px 16px',
      borderRadius: 'var(--radius-md)',
      background: isWinner ? 'rgba(251,191,36,0.1)' : highlight ? 'rgba(108,99,255,0.08)' : 'var(--bg-glass)',
      border: `1px solid ${isWinner ? 'rgba(251,191,36,0.4)' : 'var(--border-subtle)'}`,
      transition: 'all 0.3s ease',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {isWinner && (
        <div style={{ position: 'absolute', top: 0, right: 0, background: 'linear-gradient(135deg, #fbbf24, #f59e0b)', padding: '3px 10px', fontSize: '0.7rem', fontWeight: 700, color: '#000', borderBottomLeftRadius: 8 }}>🏆 WINNER</div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{player.name}</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{player.email}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: isWinner ? '#fbbf24' : 'var(--color-primary-light)' }}>
            {player.averageScore}
          </div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>avg score</div>
        </div>
      </div>
      <div style={{ height: 6, borderRadius: 3, background: 'rgba(148,163,184,0.12)', overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          borderRadius: 3,
          background: isWinner
            ? 'linear-gradient(90deg, #fbbf24, #f59e0b)'
            : 'linear-gradient(90deg, var(--color-primary), var(--color-primary-light))',
          transition: 'width 0.7s ease',
        }} />
      </div>
      {randomNumber !== null && (
        <div style={{ marginTop: 6, fontSize: '0.7rem', color: 'var(--text-muted)' }}>
          Diff from lucky #: <strong style={{ color: isWinner ? '#fbbf24' : 'inherit' }}>
            {Math.abs(player.averageScore - randomNumber).toFixed(2)}
          </strong>
        </div>
      )}
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function AdminPlayerDraw() {
  const [gift, setGift] = useState('');
  const [running, setRunning] = useState(false);
  const [drawResult, setDrawResult] = useState(null);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const [subscribers, setSubscribers] = useState([]);
  const [subLoading, setSubLoading] = useState(true);
  const [subSearch, setSubSearch] = useState('');
  const [subFilter, setSubFilter] = useState('all');
  const [copiedId, setCopiedId] = useState(null);

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 5000);
  };

  // Load subscribers
  const loadSubscribers = useCallback(() => {
    setSubLoading(true);
    api.getSubscribers()
      .then(r => setSubscribers(r.data.subscribers || []))
      .catch(() => showMsg('Failed to load subscribers', 'error'))
      .finally(() => setSubLoading(false));
  }, []);

  useEffect(() => { loadSubscribers(); }, [loadSubscribers]);

  // Copy to clipboard
  const copyId = (id) => {
    navigator.clipboard.writeText(id).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    });
  };

  // Run draw
  const handleDraw = async () => {
    if (running) return;
    setRunning(true);
    setDrawResult(null);

    // Fake spinner delay for effect
    await new Promise(res => setTimeout(res, 2200));

    try {
      const r = await api.runPlayerDraw({ giftDescription: gift });
      setDrawResult(r.data.draw);
      showMsg(`🎁 Draw complete! Winner: ${r.data.draw.winner.name}`, 'success');
    } catch (err) {
      showMsg(err.response?.data?.message || 'Draw failed', 'error');
    } finally {
      setRunning(false);
    }
  };

  // Filter subscribers
  const filteredSubs = subscribers.filter(u => {
    const matchSearch = !subSearch || u.name.toLowerCase().includes(subSearch.toLowerCase()) || u.email.toLowerCase().includes(subSearch.toLowerCase()) || u._id.includes(subSearch);
    const matchFilter = subFilter === 'all' || u.subscriptionStatus === subFilter;
    return matchSearch && matchFilter;
  });

  const activeCnt = subscribers.filter(u => u.subscriptionStatus === 'active').length;
  const inactiveCnt = subscribers.filter(u => u.subscriptionStatus !== 'active').length;

  return (
    <div>
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes winnerPulse {
          0% { box-shadow: 0 0 0 0 rgba(251,191,36,0.5); }
          70% { box-shadow: 0 0 0 16px rgba(251,191,36,0); }
          100% { box-shadow: 0 0 0 0 rgba(251,191,36,0); }
        }
        .winner-pulse { animation: winnerPulse 1.5s ease 2; }
      `}</style>

      <h1 className="admin-page-title">🎰 Player Gift Draw & Subscribers</h1>

      {msg.text && (
        <div className={`toast toast-${msg.type === 'error' ? 'error' : 'success'}`}
          style={{ position: 'static', marginBottom: 'var(--space-5)', animation: 'none' }}>
          {msg.text}
        </div>
      )}

      {/* ── DRAW SECTION ──────────────────────────────────────────────────── */}
      <section style={{ marginBottom: 'var(--space-8)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-5)' }}>
          <div style={{ width: 4, height: 28, borderRadius: 2, background: 'linear-gradient(180deg, var(--color-primary), var(--color-primary-light))' }} />
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>🎁 Gift Draw — Score-Based Random Winner</h2>
        </div>

        {/* Info note */}
        <div style={{ background: 'rgba(108,99,255,0.08)', border: '1px solid rgba(108,99,255,0.2)', borderRadius: 'var(--radius-md)', padding: '12px 16px', marginBottom: 'var(--space-5)', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          <strong>How it works:</strong> The system calculates each player's <em>average golf score</em>. A random number is generated between the 
          lowest and highest average. The player whose average is <em>closest to that number</em> wins the gift. 
          The winner is automatically notified via their dashboard.
        </div>

        <div className="card admin-draw-card">
          <div className="admin-draw-grid">
            {/* Left — form + result */}
            <div>
              <div className="form-group" style={{ marginBottom: 'var(--space-4)' }}>
                <label className="form-label">🎁 Gift Description (optional)</label>
                <input
                  id="gift-description-input"
                  className="form-input"
                  placeholder="e.g. Premium Golf Set, £100 Voucher, Monthly Subscription..."
                  value={gift}
                  onChange={e => setGift(e.target.value)}
                  disabled={running}
                  style={{ fontSize: '0.9rem' }}
                />
              </div>

              <button
                id="run-player-draw-btn"
                className="btn btn-primary"
                onClick={handleDraw}
                disabled={running}
                style={{
                  width: '100%', padding: '14px', fontSize: '1rem', fontWeight: 700,
                  background: running
                    ? 'rgba(108,99,255,0.4)'
                    : 'linear-gradient(135deg, var(--color-primary), var(--color-primary-light))',
                  boxShadow: running ? 'none' : '0 4px 20px rgba(108,99,255,0.3)',
                  letterSpacing: 0.5,
                }}>
                {running ? (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                    <div className="spinner" style={{ width: 18, height: 18 }} />
                    Drawing winner...
                  </span>
                ) : '🎰 Run Gift Draw'}
              </button>

              {/* Result box */}
              {drawResult && !running && (
                <div className={`winner-pulse`} style={{
                  marginTop: 'var(--space-5)',
                  background: 'linear-gradient(135deg, rgba(251,191,36,0.08), rgba(245,158,11,0.05))',
                  border: '1.5px solid rgba(251,191,36,0.35)',
                  borderRadius: 'var(--radius-lg)',
                  padding: 'var(--space-5)',
                }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>🏆 Draw Result</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
                    <div style={{
                      width: 50, height: 50, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
                      fontSize: '1.4rem', color: '#fff', fontWeight: 900, flexShrink: 0,
                    }}>{drawResult.winner.name[0]}</div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '1.15rem' }}>{drawResult.winner.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{drawResult.winner.email}</div>
                    </div>
                  </div>

                  <div className="admin-draw-stats">
                    {[
                      { label: 'Lucky Number', val: drawResult.randomNumber, color: '#fbbf24' },
                      { label: 'Winner Avg Score', val: drawResult.winner.averageScore, color: '#10b981' },
                      { label: 'Participants', val: drawResult.totalEligible, color: '#a78bfa' },
                    ].map(item => (
                      <div key={item.label} style={{ textAlign: 'center', background: 'rgba(0,0,0,0.15)', borderRadius: 8, padding: '10px 6px' }}>
                        <div style={{ fontSize: '1.3rem', fontWeight: 900, color: item.color }}>{item.val}</div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 3 }}>{item.label}</div>
                      </div>
                    ))}
                  </div>

                  {drawResult.giftDescription && (
                    <div style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)', borderRadius: 8, padding: '10px 14px', fontSize: '0.82rem', color: '#fbbf24', fontWeight: 600 }}>
                      🎁 Gift: {drawResult.giftDescription}
                    </div>
                  )}
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 10 }}>
                    Score range: {drawResult.minAvg} – {drawResult.maxAvg} · Winner notified via dashboard
                  </div>
                </div>
              )}
            </div>

            {/* Right — spinner */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)' }}>
              <RouletteSpinner target={drawResult?.randomNumber ?? null} running={running} />
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center', maxWidth: 140 }}>
                Random number between player score averages
              </div>
            </div>
          </div>

          {/* Players list below result */}
          {drawResult && !running && drawResult.allPlayers?.length > 0 && (
            <div style={{ marginTop: 'var(--space-6)', borderTop: '1px solid var(--border-subtle)', paddingTop: 'var(--space-5)' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 'var(--space-4)', color: 'var(--text-secondary)' }}>
                All Participants — Sorted by Average Score
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {[...drawResult.allPlayers]
                  .sort((a, b) => a.averageScore - b.averageScore)
                  .map((p, i) => (
                    <PlayerBar
                      key={p._id}
                      player={p}
                      winner={drawResult.winner}
                      maxAvg={drawResult.maxAvg}
                      randomNumber={drawResult.randomNumber}
                      highlight={i % 2 === 0}
                    />
                  ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── SUBSCRIBERS SECTION ───────────────────────────────────────────── */}
      <section>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-5)' }}>
          <div style={{ width: 4, height: 28, borderRadius: 2, background: 'linear-gradient(180deg, #10b981, #34d399)' }} />
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>👥 All Subscribers</h2>
          <div style={{ display: 'flex', gap: 'var(--space-2)', marginLeft: 'auto' }}>
            <span style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 20, padding: '2px 12px', fontSize: '0.75rem', fontWeight: 600 }}>
              {activeCnt} Active
            </span>
            <span style={{ background: 'rgba(148,163,184,0.12)', color: '#94a3b8', border: '1px solid rgba(148,163,184,0.25)', borderRadius: 20, padding: '2px 12px', fontSize: '0.75rem', fontWeight: 600 }}>
              {inactiveCnt} Inactive
            </span>
          </div>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 'var(--space-3)', marginBottom: 'var(--space-4)', flexWrap: 'wrap' }}>
          <input
            id="sub-search-input"
            className="form-input"
            placeholder="🔍  Search by name, email or ID..."
            value={subSearch}
            onChange={e => setSubSearch(e.target.value)}
            style={{ flex: 1, minWidth: 200, fontSize: '0.85rem' }}
          />
          <select
            id="sub-filter-select"
            className="form-select"
            value={subFilter}
            onChange={e => setSubFilter(e.target.value)}
            style={{ minWidth: 140, fontSize: '0.85rem' }}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="cancelled">Cancelled</option>
            <option value="lapsed">Lapsed</option>
            <option value="trialing">Trialing</option>
          </select>
          <button className="btn btn-outline btn-sm" onClick={loadSubscribers} id="refresh-subscribers-btn" title="Refresh">
            🔄 Refresh
          </button>
        </div>

        {subLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: 68 }} />)}
          </div>
        ) : filteredSubs.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🔍</div>
            <p>No subscribers match your search.</p>
          </div>
        ) : (
          <>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 'var(--space-3)' }}>
              Showing {filteredSubs.length} of {subscribers.length} total
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {filteredSubs.map((user, idx) => {
                const st = statusColor(user.subscriptionStatus);
                const pl = planBadge(user.subscriptionPlan);
                const expiry = user.subscriptionExpiry ? new Date(user.subscriptionExpiry) : null;
                const expired = expiry && expiry < new Date();
                const isCopied = copiedId === user._id;
                return (
                  <div key={user._id} id={`subscriber-row-${user._id}`} className="subscriber-row">
                    {/* Avatar/Number */}
                    <div style={{
                      width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-light))',
                      fontSize: '0.78rem', fontWeight: 700, color: '#fff', flexShrink: 0,
                    }}>{user.name[0]}</div>

                    {/* Name + ID */}
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{user.name}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                        <code style={{
                          fontSize: '0.68rem', color: 'var(--text-muted)',
                          background: 'rgba(148,163,184,0.1)', padding: '1px 6px', borderRadius: 4,
                          fontFamily: 'monospace', letterSpacing: 0.5,
                          userSelect: 'all',
                        }}>{user._id}</code>
                        <button
                          onClick={() => copyId(user._id)}
                          title="Copy ID"
                          style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: isCopied ? '#10b981' : 'var(--text-muted)',
                            fontSize: '0.72rem', padding: '1px 4px',
                            transition: 'color 0.2s',
                          }}>
                          {isCopied ? '✓ Copied' : '⎘ Copy'}
                        </button>
                      </div>
                    </div>

                    {/* Email + expiry */}
                    <div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{user.email}</div>
                      {expiry && (
                        <div style={{ fontSize: '0.68rem', marginTop: 2, color: expired ? '#f87171' : 'var(--text-muted)' }}>
                          {expired ? '⚠️ Expired: ' : 'Expires: '}{expiry.toLocaleDateString('en-GB')}
                        </div>
                      )}
                    </div>

                    {/* Plan badge */}
                    <div style={{
                      background: pl.bg, color: pl.color,
                      padding: '4px 12px', borderRadius: 20,
                      fontSize: '0.72rem', fontWeight: 700,
                      whiteSpace: 'nowrap',
                    }}>{pl.label}</div>

                    {/* Status badge */}
                    <div style={{
                      background: st.bg, color: st.color,
                      border: `1px solid ${st.border}`,
                      padding: '4px 12px', borderRadius: 20,
                      fontSize: '0.72rem', fontWeight: 700,
                      textTransform: 'capitalize',
                      whiteSpace: 'nowrap',
                    }}>{user.subscriptionStatus}</div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
