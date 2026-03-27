import { useState, useEffect } from 'react';
import * as api from '../../api';

export default function AdminWinners() {
  const [winners, setWinners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const load = () => {
    setLoading(true);
    api.getAdminWinners().then(r => setWinners(r.data.winners)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);
  const showMsg = (text, type = 'success') => { setMsg({ text, type }); setTimeout(() => setMsg({ text: '', type: '' }), 3000); };

  const handleVerify = async (drawId, winnerId, status) => {
    const note = status === 'rejected' ? prompt('Rejection reason (optional):') : null;
    try {
      await api.verifyWinner(drawId, winnerId, { status, adminNote: note });
      load();
      showMsg(`Winner ${status}.`);
    } catch { showMsg('Error', 'error'); }
  };

  const handlePayout = async (drawId, winnerId) => {
    if (!confirm('Mark this winner as paid?')) return;
    try { await api.markPayout(drawId, winnerId); load(); showMsg('Payout marked.'); } catch { showMsg('Error', 'error'); }
  };

  const statusBadge = (s) => ({
    pending: <span className="badge badge-warning">Pending Proof</span>,
    proof_uploaded: <span className="badge badge-primary">Proof Uploaded</span>,
    approved: <span className="badge badge-success">Approved</span>,
    rejected: <span className="badge badge-danger">Rejected</span>,
    paid: <span className="badge badge-success">💰 Paid</span>,
  }[s] || <span className="badge badge-muted">{s}</span>);

  return (
    <div>
      <h1 className="admin-page-title">🏆 Winners Management</h1>
      {msg.text && <div className={`toast toast-${msg.type === 'error' ? 'error' : 'success'}`} style={{ position: 'static', marginBottom: 'var(--space-4)', animation: 'none' }}>{msg.text}</div>}

      {loading ? <div className="skeleton" style={{ height: 300 }} /> : winners.length === 0 ? (
        <div className="empty-state card"><div className="empty-state-icon">🏆</div><h3>No winners yet</h3><p>Publish a draw to generate winners.</p></div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Draw</th><th>Winner</th><th>Email</th><th>Match</th><th>Prize</th><th>Status</th><th>Proof</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {winners.map((w, i) => (
                <tr key={i}>
                  <td data-label="Draw">{new Date(0, w.month - 1).toLocaleString('default', { month: 'short' })} {w.year}</td>
                  <td data-label="Winner"><strong style={{ color: 'var(--text-primary)' }}>{w.winner.user?.name || '—'}</strong></td>
                  <td data-label="Email" style={{ fontSize: '0.8rem' }}>{w.winner.user?.email || '—'}</td>
                  <td data-label="Match"><span className="badge badge-primary">{w.winner.matchType}</span></td>
                  <td data-label="Prize" style={{ color: 'var(--color-secondary)', fontWeight: 700 }}>£{((w.winner.prizeAmount || 0) / 100).toFixed(2)}</td>
                  <td data-label="Status">{statusBadge(w.winner.paymentStatus)}</td>
                  <td data-label="Proof">
                    {w.winner.proofFile
                      ? <a href={`http://localhost:5000${w.winner.proofFile}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">👁 View</a>
                      : <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>None</span>}
                  </td>
                  <td data-label="Actions">
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      {w.winner.paymentStatus === 'proof_uploaded' && (
                        <>
                          <button className="btn btn-charity btn-sm" onClick={() => handleVerify(w.drawId, w.winner._id, 'approved')} id={`approve-winner-${i}`}>✓ Approve</button>
                          <button className="btn btn-sm" style={{ background: 'rgba(239,68,68,0.12)', color: '#F87171', border: '1px solid rgba(239,68,68,0.25)' }} onClick={() => handleVerify(w.drawId, w.winner._id, 'rejected')}>✕ Reject</button>
                        </>
                      )}
                      {w.winner.paymentStatus === 'approved' && (
                        <button className="btn btn-gold btn-sm" onClick={() => handlePayout(w.drawId, w.winner._id)} id={`payout-winner-${i}`}>💰 Mark Paid</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
