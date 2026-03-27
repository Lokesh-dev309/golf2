import { useState, useEffect } from 'react';
import * as api from '../../api';
import { useAuth } from '../../context/AuthContext';

export default function Winnings() {
  const { user } = useAuth();
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadDrawId, setUploadDrawId] = useState(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });

  useEffect(() => {
    api.getDraws().then(r => setDraws(r.data.draws)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const showMsg = (text, type = 'success') => { setMsg({ text, type }); setTimeout(() => setMsg({ text: '', type: '' }), 4000); };

  const myWins = draws.flatMap(draw =>
    (draw.winners || [])
      .filter(w => w.user?._id === user?._id || w.user === user?._id)
      .map(w => ({ ...w, drawId: draw._id, month: draw.month, year: draw.year, drawNumbers: draw.drawNumbers }))
  );

  const handleUpload = async (drawId) => {
    if (!file) { showMsg('Please select a file first', 'error'); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('proof', file);
      await api.uploadProof(drawId, fd);
      showMsg('Proof uploaded! Awaiting admin review.');
      setUploadDrawId(null);
      setFile(null);
      api.getDraws().then(r => setDraws(r.data.draws)).catch(() => {});
    } catch (err) {
      showMsg(err.response?.data?.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const statusBadge = (s) => ({
    pending: <span className="badge badge-warning">Pending Proof</span>,
    proof_uploaded: <span className="badge badge-primary">Under Review</span>,
    approved: <span className="badge badge-success">Approved ✓</span>,
    rejected: <span className="badge badge-danger">Rejected</span>,
    paid: <span className="badge badge-success">💰 Paid</span>,
  }[s] || <span className="badge badge-muted">{s}</span>);

  return (
    <div>
      <h1 className="dash-page-title">💰 Winnings</h1>
      <p className="dash-subtitle">Track your draw prizes and payment status. Winners must upload proof of scores to receive payment.</p>

      {/* Summary */}
      <div className="grid grid-3 gap-4" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="stat-card">
          <div className="stat-label">Total Won</div>
          <div className="stat-value gradient-text-gold">£{((user?.totalWon || 0) / 100).toFixed(2)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Prize Wins</div>
          <div className="stat-value gradient-text">{myWins.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Payment Status</div>
          <div style={{ marginTop: 'var(--space-2)' }}>{statusBadge(user?.paymentStatus || 'none')}</div>
        </div>
      </div>

      {msg.text && <div className={`toast toast-${msg.type === 'error' ? 'error' : 'success'}`} style={{ position: 'static', marginBottom: 'var(--space-4)', animation: 'none' }}>{msg.text}</div>}

      {loading ? <div className="skeleton" style={{ height: 200 }} /> : myWins.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon">🏆</div>
          <h3>No wins yet</h3>
          <p>Keep entering scores every month. Your first win could be next draw!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {myWins.map((w, i) => (
            <div key={i} className="card">
              <div className="flex-between" style={{ marginBottom: 'var(--space-4)' }}>
                <div>
                  <h3 style={{ fontSize: '1rem', margin: '0 0 4px' }}>
                    🎉 {new Date(0, w.month - 1).toLocaleString('default', { month: 'long' })} {w.year} Draw
                  </h3>
                  <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                    <span className="badge badge-primary">{w.matchType}</span>
                    {statusBadge(w.paymentStatus)}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-heading)', color: 'var(--color-secondary)' }}>
                    £{((w.prizeAmount || 0) / 100).toFixed(2)}
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Prize amount</span>
                </div>
              </div>

              {w.matchedNumbers?.length > 0 && (
                <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-4)', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', alignSelf: 'center' }}>Matched:</span>
                  {w.matchedNumbers.map((n, j) => <div key={j} className="draw-number draw-number-gold" style={{ width: 40, height: 40, fontSize: '0.85rem' }}>{n}</div>)}
                </div>
              )}

              {w.adminNote && <div style={{ padding: 10, background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', color: '#F87171', marginBottom: 'var(--space-3)' }}>Admin note: {w.adminNote}</div>}

              {/* Upload proof */}
              {(w.paymentStatus === 'pending' || w.paymentStatus === 'rejected') && (
                <div style={{ padding: 'var(--space-4)', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                  <p style={{ fontSize: '0.85rem', marginBottom: 'var(--space-3)' }}>
                    📸 Upload a screenshot of your golf scores to claim your prize.
                  </p>
                  {uploadDrawId === w.drawId ? (
                    <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center', flexWrap: 'wrap' }}>
                      <input type="file" accept="image/*,.pdf" onChange={e => setFile(e.target.files[0])}
                        style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }} id={`proof-upload-${i}`} />
                      <button className="btn btn-primary btn-sm" onClick={() => handleUpload(w.drawId)} disabled={uploading}>
                        {uploading ? <div className="spinner" style={{width:16,height:16}} /> : 'Upload Proof'}
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setUploadDrawId(null)}>Cancel</button>
                    </div>
                  ) : (
                    <button className="btn btn-primary btn-sm" onClick={() => setUploadDrawId(w.drawId)} id={`upload-proof-btn-${i}`}>📸 Upload Score Proof</button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
