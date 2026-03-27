import { useState, useEffect } from 'react';
import * as api from '../../api';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});
  const [msg, setMsg] = useState({ text: '', type: '' });

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.getAdminUsers({ page, search, limit: 15 });
      setUsers(r.data.users);
      setTotal(r.data.total);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, [page, search]);

  const showMsg = (text, type = 'success') => { setMsg({ text, type }); setTimeout(() => setMsg({ text: '', type: '' }), 3000); };

  const handleEdit = async (id) => {
    try {
      await api.updateAdminUser(id, editData);
      setEditId(null);
      load();
      showMsg('User updated.');
    } catch (err) { showMsg(err.response?.data?.message || 'Error', 'error'); }
  };

  const handleDeactivate = async (id) => {
    if (!confirm('Deactivate this user?')) return;
    try { await api.deactivateUser(id); load(); showMsg('User deactivated.'); } catch { showMsg('Error', 'error'); }
  };

  return (
    <div>
      <h1 className="admin-page-title">👥 User Management</h1>
      {msg.text && <div className={`toast toast-${msg.type === 'error' ? 'error' : 'success'}`} style={{ position: 'static', marginBottom: 'var(--space-4)', animation: 'none' }}>{msg.text}</div>}

      <div style={{ display: 'flex', gap: 'var(--space-3)', marginBottom: 'var(--space-5)', alignItems: 'center' }}>
        <input className="form-input" placeholder="🔍 Search by name or email..." value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          style={{ maxWidth: 360 }} id="admin-user-search" />
        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{total} total users</span>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Plan</th><th>Scores</th><th>Won</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? <tr><td colSpan="8" style={{ textAlign: 'center', padding: '40px' }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
              : users.map(u => (
                <tr key={u._id}>
                  <td data-label="Name"><strong style={{ color: 'var(--text-primary)' }}>{u.name}</strong></td>
                  <td data-label="Email">{u.email}</td>
                  <td data-label="Role"><span className={`badge ${u.role === 'admin' ? 'badge-primary' : 'badge-muted'}`}>{u.role}</span></td>
                  <td data-label="Status">
                    {editId === u._id
                      ? <select className="form-select" style={{ width: 130, padding: '6px 10px' }} value={editData.subscriptionStatus || u.subscriptionStatus} onChange={e => setEditData(p => ({...p, subscriptionStatus: e.target.value}))}>
                          {['active','inactive','cancelled','lapsed'].map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      : <span className={`badge ${u.subscriptionStatus === 'active' ? 'badge-success' : 'badge-muted'}`}>{u.subscriptionStatus}</span>}
                  </td>
                  <td data-label="Plan">{u.subscriptionPlan || '—'}</td>
                  <td data-label="Scores">{u.scores?.length || 0}/5</td>
                  <td data-label="Won">£{((u.totalWon || 0) / 100).toFixed(2)}</td>
                  <td data-label="Actions">
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      {editId === u._id ? (
                        <>
                          <button className="btn btn-primary btn-sm" onClick={() => handleEdit(u._id)}>Save</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => setEditId(null)}>✕</button>
                        </>
                      ) : (
                        <>
                          <button className="btn btn-ghost btn-sm" onClick={() => { setEditId(u._id); setEditData({ subscriptionStatus: u.subscriptionStatus }); }} id={`edit-user-${u._id}`}>✏️</button>
                          <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-danger)' }} onClick={() => handleDeactivate(u._id)}>🗑️</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {total > 15 && (
        <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-4)', justifyContent: 'center' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>← Prev</button>
          <span style={{ padding: '9px 16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Page {page} of {Math.ceil(total / 15)}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => p + 1)} disabled={page * 15 >= total}>Next →</button>
        </div>
      )}
    </div>
  );
}
