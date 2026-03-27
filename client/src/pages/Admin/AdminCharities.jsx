import { useState, useEffect } from 'react';
import * as api from '../../api';

export default function AdminCharities() {
  const [charities, setCharities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', shortDescription: '', description: '', category: 'health', country: 'UK', website: '' });
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const load = () => {
    setLoading(true);
    api.getCharities().then(r => setCharities(r.data.charities)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);
  const showMsg = (text, type = 'success') => { setMsg({ text, type }); setTimeout(() => setMsg({ text: '', type: '' }), 3000); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) { await api.updateCharity(editId, form); showMsg('Charity updated.'); }
      else { await api.createCharity(form); showMsg('Charity created.'); }
      load();
      setForm({ name: '', shortDescription: '', description: '', category: 'health', country: 'UK', website: '' });
      setEditId(null);
    } catch (err) { showMsg(err.response?.data?.message || 'Error', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Deactivate this charity?')) return;
    try { await api.deleteCharity(id); load(); showMsg('Charity deactivated.'); } catch { showMsg('Error', 'error'); }
  };

  const handleFeature = async (id, featured) => {
    try { await api.updateCharity(id, { featured: !featured }); load(); showMsg('Updated.'); } catch { showMsg('Error', 'error'); }
  };

  const cats = ['health', 'environment', 'education', 'children', 'sports', 'community', 'animals', 'other'];

  return (
    <div>
      <h1 className="admin-page-title">❤️ Charity Management</h1>
      {msg.text && <div className={`toast toast-${msg.type === 'error' ? 'error' : 'success'}`} style={{ position: 'static', marginBottom: 'var(--space-4)', animation: 'none' }}>{msg.text}</div>}

      {/* Form */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <h3 style={{ fontSize: '1rem', margin: '0 0 var(--space-4)' }}>{editId ? 'Edit Charity' : 'Add New Charity'}</h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
            <div className="form-group">
              <label className="form-label">Charity Name</label>
              <input className="form-input" value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))} required id="charity-name-input" />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={e => setForm(p => ({...p, category: e.target.value}))}>
                {cats.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Short Description (max 200 chars)</label>
            <input className="form-input" value={form.shortDescription} onChange={e => setForm(p => ({...p, shortDescription: e.target.value}))} maxLength="200" required />
          </div>
          <div className="form-group">
            <label className="form-label">Full Description</label>
            <textarea className="form-input" rows="4" value={form.description} onChange={e => setForm(p => ({...p, description: e.target.value}))} required style={{ resize: 'vertical' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
            <div className="form-group">
              <label className="form-label">Country</label>
              <input className="form-input" value={form.country} onChange={e => setForm(p => ({...p, country: e.target.value}))} />
            </div>
            <div className="form-group">
              <label className="form-label">Website</label>
              <input className="form-input" type="url" value={form.website} onChange={e => setForm(p => ({...p, website: e.target.value}))} placeholder="https://..." />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
            <button type="submit" className="btn btn-charity btn-sm" id="save-charity-admin-btn">{editId ? '💾 Update Charity' : '+ Add Charity'}</button>
            {editId && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditId(null); setForm({ name: '', shortDescription: '', description: '', category: 'health', country: 'UK', website: '' }); }}>Cancel</button>}
          </div>
        </form>
      </div>

      {/* List */}
      {loading ? <div className="skeleton" style={{ height: 200 }} /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {charities.map(c => (
            <div key={c._id} className="card" style={{ flexDirection: 'row', display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-4)' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 4 }}>
                  <strong>{c.name}</strong>
                  {c.featured && <span className="badge badge-warning">⭐ Featured</span>}
                  <span className="badge badge-muted">{c.category}</span>
                </div>
                <p style={{ fontSize: '0.82rem', margin: 0 }}>{c.shortDescription}</p>
              </div>
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => handleFeature(c._id, c.featured)}>{c.featured ? '★ Unfeature' : '☆ Feature'}</button>
                <button className="btn btn-ghost btn-sm" onClick={() => { setEditId(c._id); setForm({ name: c.name, shortDescription: c.shortDescription || '', description: c.description, category: c.category, country: c.country || 'UK', website: c.website || '' }); }}>✏️</button>
                <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-danger)' }} onClick={() => handleDelete(c._id)}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
