import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import * as api from '../../api';

export default function Scores() {
  const { user, refreshUser } = useAuth();
  const [scores, setScores] = useState([]);
  const [form, setForm] = useState({ value: '', date: new Date().toISOString().split('T')[0] });
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });

  useEffect(() => {
    api.getScores().then(r => setScores(r.data.scores || [])).catch(() => {});
  }, []);

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3000);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    const val = Number(form.value);
    if (!val || val < 1 || val > 45) { showMsg('Score must be between 1 and 45', 'error'); return; }
    setLoading(true);
    try {
      const r = await api.addScore({ value: val, date: form.date });
      setScores(r.data.scores);
      await refreshUser();
      setForm({ value: '', date: new Date().toISOString().split('T')[0] });
      showMsg(r.data.message || 'Score added!');
    } catch (err) {
      showMsg(err.response?.data?.message || 'Error adding score', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const r = await api.deleteScore(id);
      setScores(r.data.scores);
      await refreshUser();
      showMsg('Score deleted.');
    } catch {
      showMsg('Error deleting score', 'error');
    }
  };

  const handleEditSave = async (id) => {
    try {
      const r = await api.updateScore(id, editForm);
      setScores(r.data.scores);
      setEditId(null);
      showMsg('Score updated.');
    } catch {
      showMsg('Error updating score', 'error');
    }
  };

  const getScoreColor = (v) => {
    if (v >= 36) return '#F59E0B';
    if (v >= 28) return '#10B981';
    if (v >= 20) return '#6C63FF';
    return '#EF4444';
  };

  return (
    <div>
      <h1 className="dash-page-title">⛳ My Scores</h1>
      <p className="dash-subtitle">Enter your Stableford scores (1–45). Only your latest 5 are kept — oldest is replaced automatically when you add a 6th.</p>

      {msg.text && (
        <div className={`toast toast-${msg.type === 'error' ? 'error' : 'success'}`} style={{ position: 'static', marginBottom: 'var(--space-4)', animation: 'none' }}>
          {msg.type === 'error' ? '❌' : '✅'} {msg.text}
        </div>
      )}

      {/* Add Score Form */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <h3 style={{ fontSize: '1rem', margin: '0 0 var(--space-4)' }}>Add New Score</h3>
        <form onSubmit={handleAdd} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 'var(--space-3)', alignItems: 'end' }}>
          <div className="form-group">
            <label className="form-label">Stableford Score (1–45)</label>
            <input type="number" className="form-input" placeholder="e.g. 32" min="1" max="45"
              value={form.value} onChange={e => setForm(p => ({...p, value: e.target.value}))} required id="score-value-input" />
          </div>
          <div className="form-group">
            <label className="form-label">Date Played</label>
            <input type="date" className="form-input" value={form.date}
              onChange={e => setForm(p => ({...p, date: e.target.value}))} required id="score-date-input" />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} id="add-score-btn" style={{ marginBottom: 0 }}>
            {loading ? <div className="spinner" style={{ width: 18, height: 18 }} /> : '+ Add Score'}
          </button>
        </form>
        {scores.length >= 5 && (
          <p style={{ fontSize: '0.8rem', color: 'var(--color-warning)', marginTop: 'var(--space-3)' }}>
            ⚠️ You have 5 scores. Adding a new one will remove your oldest score automatically.
          </p>
        )}
      </div>

      {/* Score List */}
      <div className="card">
        <div className="flex-between" style={{ marginBottom: 'var(--space-4)' }}>
          <h3 style={{ fontSize: '1rem', margin: 0 }}>Score History <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>({scores.length}/5)</span></h3>
          {scores.length >= 5 && <span className="badge badge-success">Draw Eligible ✓</span>}
          {scores.length < 5 && scores.length > 0 && <span className="badge badge-warning">{5 - scores.length} more to be eligible</span>}
        </div>

        {!scores.length ? (
          <div className="empty-state" style={{ padding: 'var(--space-8) 0' }}>
            <div className="empty-state-icon">⛳</div>
            <h3>No scores yet</h3>
            <p>Add your first Stableford score using the form above</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {scores.map((s, i) => (
              <div key={s._id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: '14px 16px', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', transition: 'border-color 0.2s' }}>
                <div style={{ width: 52, height: 52, borderRadius: '50%', background: `${getScoreColor(s.value)}20`, border: `2px solid ${getScoreColor(s.value)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem', fontFamily: 'var(--font-heading)', color: getScoreColor(s.value), flexShrink: 0 }}>
                  {s.value}
                </div>
                {editId === s._id ? (
                  <div style={{ flex: 1, display: 'flex', gap: 'var(--space-2)', alignItems: 'center', flexWrap: 'wrap' }}>
                    <input type="number" className="form-input" style={{ width: 90 }} value={editForm.value||''} min="1" max="45"
                      onChange={e => setEditForm(p => ({...p, value: e.target.value}))} />
                    <input type="date" className="form-input" style={{ width: 160 }} value={editForm.date||''}
                      onChange={e => setEditForm(p => ({...p, date: e.target.value}))} />
                    <button className="btn btn-primary btn-sm" onClick={() => handleEditSave(s._id)}>Save</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setEditId(null)}>Cancel</button>
                  </div>
                ) : (
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>#{i + 1} · Latest First</span>
                      {i === 0 && <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>Most Recent</span>}
                    </div>
                    <strong style={{ fontSize: '0.9rem' }}>{new Date(s.date).toLocaleDateString('en-GB', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</strong>
                  </div>
                )}
                {editId !== s._id && (
                  <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setEditId(s._id); setEditForm({ value: s.value, date: new Date(s.date).toISOString().split('T')[0] }); }}>✏️</button>
                    <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-danger)' }} onClick={() => handleDelete(s._id)}>🗑️</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
