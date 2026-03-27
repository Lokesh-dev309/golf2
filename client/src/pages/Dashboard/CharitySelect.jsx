import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import * as api from '../../api';

export default function CharitySelect() {
  const { user, refreshUser } = useAuth();
  const [charities, setCharities] = useState([]);
  const [selected, setSelected] = useState(user?.selectedCharity?._id || user?.selectedCharity || '');
  const [percentage, setPercentage] = useState(user?.charityPercentage || 10);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });

  useEffect(() => {
    api.getCharities().then(r => setCharities(r.data.charities)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const showMsg = (text, type = 'success') => { setMsg({ text, type }); setTimeout(() => setMsg({ text: '', type: '' }), 3000); };

  const handleSave = async () => {
    if (!selected) { showMsg('Please select a charity', 'error'); return; }
    setSaving(true);
    try {
      await api.updateUserCharity({ charityId: selected, charityPercentage: percentage });
      await refreshUser();
      showMsg('Charity preferences saved!');
    } catch (err) {
      showMsg(err.response?.data?.message || 'Error saving', 'error');
    } finally {
      setSaving(false);
    }
  };

  const monthlyContrib = Math.floor(999 * (percentage / 100));
  const yearlyContrib = Math.floor(9990 * (percentage / 100));

  return (
    <div>
      <h1 className="dash-page-title">❤️ My Charity</h1>
      <p className="dash-subtitle">Choose which charity receives a portion of your subscription fee. Minimum 10%, you can give more.</p>

      {msg.text && <div className={`toast toast-${msg.type === 'error' ? 'error' : 'success'}`} style={{ position: 'static', marginBottom: 'var(--space-4)', animation: 'none' }}>{msg.text}</div>}

      {/* Contribution Slider */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <h3 style={{ fontSize: '1rem', margin: '0 0 var(--space-5)' }}>Charity Contribution Percentage</h3>
        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
            <label className="form-label">Your contribution: <span className="gradient-text-charity" style={{ fontSize: '1.2rem', fontWeight: 800 }}>{percentage}%</span></label>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Min. 10% · Max. 100%</span>
          </div>
          <input type="range" min="10" max="100" step="5" value={percentage}
            onChange={e => setPercentage(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--color-accent)', height: 6, cursor: 'pointer' }}
            id="charity-pct-slider" />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>
            <span>10%</span><span>50%</span><span>100%</span>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', marginTop: 'var(--space-5)' }}>
          <div style={{ padding: '14px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.20)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#34D399' }}>£{(monthlyContrib / 100).toFixed(2)}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>per month (monthly plan)</div>
          </div>
          <div style={{ padding: '14px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.20)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#34D399' }}>£{(yearlyContrib / 100).toFixed(2)}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>per year (annual plan)</div>
          </div>
        </div>
      </div>

      {/* Charity Selection */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <h3 style={{ fontSize: '1rem', margin: '0 0 var(--space-4)' }}>Choose Your Charity</h3>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 70 }} />)}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {charities.map(c => (
              <div key={c._id}
                onClick={() => setSelected(c._id)}
                id={`charity-select-${c.slug}`}
                style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: '14px 16px', background: selected === c._id ? 'rgba(16,185,129,0.06)' : 'var(--bg-glass)', border: `1.5px solid ${selected === c._id ? 'rgba(16,185,129,0.35)' : 'var(--border-subtle)'}`, borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'all 0.2s' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: selected === c._id ? 'rgba(16,185,129,0.15)' : 'var(--bg-elevated)', border: `2px solid ${selected === c._id ? '#10B981' : 'var(--border-subtle)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>
                  {selected === c._id ? '✓' : '❤️'}
                </div>
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: '0.9rem', display: 'block' }}>{c.name}</strong>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.shortDescription}</span>
                </div>
                {c.featured && <span className="badge badge-warning">Featured</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      <button className="btn btn-charity btn-lg" onClick={handleSave} disabled={saving || !selected} id="save-charity-btn">
        {saving ? <><div className="spinner" style={{ width: 18, height: 18 }} /> Saving...</> : '❤️ Save Charity Preferences'}
      </button>
    </div>
  );
}
