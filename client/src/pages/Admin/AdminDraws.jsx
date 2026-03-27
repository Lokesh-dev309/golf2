import { useState, useEffect } from 'react';
import * as api from '../../api';

export default function AdminDraws() {
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ drawType: 'random', algorithmMode: 'most-frequent', notes: '' });
  const [simResult, setSimResult] = useState(null);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const load = () => {
    setLoading(true);
    api.getDraws({ all: true }).then(r => setDraws(r.data.draws)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);
  const showMsg = (text, type = 'success') => { setMsg({ text, type }); setTimeout(() => setMsg({ text: '', type: '' }), 4000); };

  const handleCreate = async () => {
    setCreating(true);
    try {
      await api.createDraw(form);
      load();
      showMsg('Draw created successfully.');
    } catch (err) { showMsg(err.response?.data?.message || 'Error', 'error'); }
    finally { setCreating(false); }
  };

  const handleSimulate = async (id) => {
    try {
      const r = await api.simulateDraw(id);
      setSimResult(r.data.simulation);
      load();
      showMsg('Simulation complete! Review results before publishing.');
    } catch (err) { showMsg(err.response?.data?.message || 'Simulation error', 'error'); }
  };

  const handlePublish = async (id) => {
    if (!confirm('Publish this draw? Winners will be notified and results will go live.')) return;
    try {
      await api.publishDraw(id);
      load();
      setSimResult(null);
      showMsg('Draw published! Winners have been notified.');
    } catch (err) { showMsg(err.response?.data?.message || 'Publish error', 'error'); }
  };

  return (
    <div>
      <h1 className="admin-page-title">🎱 Draw Management</h1>
      {msg.text && <div className={`toast toast-${msg.type === 'error' ? 'error' : 'success'}`} style={{ position: 'static', marginBottom: 'var(--space-4)', animation: 'none' }}>{msg.text}</div>}

      {/* Create Draw */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <h3 style={{ fontSize: '1rem', margin: '0 0 var(--space-5)' }}>Create Monthly Draw</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr auto', gap: 'var(--space-3)', alignItems: 'end', flexWrap: 'wrap' }}>
          <div className="form-group">
            <label className="form-label">Draw Type</label>
            <select className="form-select" value={form.drawType} onChange={e => setForm(p => ({...p, drawType: e.target.value}))} id="draw-type-select">
              <option value="random">Random</option>
              <option value="algorithmic">Algorithmic</option>
            </select>
          </div>
          {form.drawType === 'algorithmic' && (
            <div className="form-group">
              <label className="form-label">Algorithm Mode</label>
              <select className="form-select" value={form.algorithmMode} onChange={e => setForm(p => ({...p, algorithmMode: e.target.value}))}>
                <option value="most-frequent">Most Frequent</option>
                <option value="least-frequent">Least Frequent</option>
              </select>
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Notes (optional)</label>
            <input className="form-input" placeholder="Internal notes..." value={form.notes} onChange={e => setForm(p => ({...p, notes: e.target.value}))} />
          </div>
          <button className="btn btn-primary" onClick={handleCreate} disabled={creating} id="create-draw-btn">
            {creating ? <div className="spinner" style={{width:18,height:18}} /> : '+ Create Draw'}
          </button>
        </div>
      </div>

      {/* Simulation Result */}
      {simResult && (
        <div className="card" style={{ marginBottom: 'var(--space-6)', borderColor: 'rgba(108,99,255,0.35)' }}>
          <h3 style={{ fontSize: '1rem', margin: '0 0 var(--space-4)', color: 'var(--color-primary-light)' }}>🔍 Simulation Preview</h3>
          <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
            {simResult.drawNumbers?.map((n, i) => <div key={i} className="draw-number" style={{ width: 44, height: 44, fontSize: '0.9rem' }}>{n}</div>)}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-3)' }}>
            {['winners5','winners4','winners3'].map((tier, i) => (
              <div key={i} style={{ padding: 'var(--space-3)', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 6 }}>{['5-Match','4-Match','3-Match'][i]}</div>
                {simResult[tier]?.length === 0
                  ? <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>No winners</span>
                  : simResult[tier].map((w, j) => <div key={j} style={{ fontSize: '0.78rem', color: 'var(--color-accent)' }}>🏆 {w.name}</div>)}
              </div>
            ))}
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 'var(--space-3)' }}>
            {simResult.totalParticipants} participants in this draw.
          </p>
        </div>
      )}

      {/* Draws List */}
      {loading ? <div className="skeleton" style={{ height: 300 }} /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {draws.map(draw => {
            const monthName = new Date(0, draw.month - 1).toLocaleString('default', { month: 'long' });
            return (
              <div key={draw._id} className="card">
                <div className="flex-between" style={{ marginBottom: 'var(--space-3)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                    <h3 style={{ fontSize: '1rem', margin: 0 }}>{monthName} {draw.year}</h3>
                    <span className={`badge ${draw.status === 'published' ? 'badge-success' : draw.status === 'simulated' ? 'badge-primary' : 'badge-muted'}`}>{draw.status}</span>
                    <span className="badge badge-muted">{draw.drawType}</span>
                  </div>
                  <span style={{ fontWeight: 700, color: 'var(--color-secondary)' }}>Pool: £{((draw.prizePool?.total || 0) / 100).toFixed(2)}</span>
                </div>
                {draw.drawNumbers?.length > 0 && (
                  <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
                    {draw.drawNumbers.map((n, i) => <div key={i} className="draw-number" style={{ width: 40, height: 40, fontSize: '0.85rem' }}>{n}</div>)}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                  {draw.status === 'draft' && <button className="btn btn-outline btn-sm" onClick={() => handleSimulate(draw._id)} id={`simulate-draw-${draw._id}`}>🔍 Simulate</button>}
                  {draw.status === 'simulated' && <button className="btn btn-outline btn-sm" onClick={() => handleSimulate(draw._id)}>🔄 Re-Simulate</button>}
                  {(draw.status === 'draft' || draw.status === 'simulated') && <button className="btn btn-gold btn-sm" onClick={() => handlePublish(draw._id)} id={`publish-draw-${draw._id}`}>🚀 Publish</button>}
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', alignSelf: 'center' }}>{draw.activeSubscribersAtDraw} participants · {draw.winners?.length || 0} winners</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
