import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import * as api from '../../api';

export default function Settings() {
  const { user, refreshUser, logout } = useAuth();
  const [profile, setProfile] = useState({ name: user?.name || '', country: user?.country || '', handicap: user?.handicap || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const showMsg = (text, type = 'success') => { setMsg({ text, type }); setTimeout(() => setMsg({ text: '', type: '' }), 3000); };

  const handleProfileSave = async () => {
    setSaving(true);
    try {
      await api.updateMe(profile);
      await refreshUser();
      showMsg('Profile updated!');
    } catch (err) {
      showMsg(err.response?.data?.message || 'Error saving', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) { showMsg('Passwords do not match', 'error'); return; }
    setSaving(true);
    try {
      await api.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
      showMsg('Password changed successfully!');
    } catch (err) {
      showMsg(err.response?.data?.message || 'Error changing password', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel your subscription?')) return;
    setCancelling(true);
    try {
      await api.cancelSub();
      await refreshUser();
      showMsg('Subscription cancelled. You retain access until expiry.');
    } catch (err) {
      showMsg(err.response?.data?.message || 'Error cancelling', 'error');
    } finally {
      setCancelling(false);
    }
  };

  const expiry = user?.subscriptionExpiry ? new Date(user.subscriptionExpiry).toLocaleDateString('en-GB') : '—';

  return (
    <div>
      <h1 className="dash-page-title">⚙️ Settings</h1>

      {msg.text && <div className={`toast toast-${msg.type === 'error' ? 'error' : 'success'}`} style={{ position: 'static', marginBottom: 'var(--space-4)', animation: 'none' }}>{msg.text}</div>}

      {/* Profile */}
      <div className="card" style={{ marginBottom: 'var(--space-5)' }}>
        <h3 style={{ fontSize: '1rem', margin: '0 0 var(--space-5)' }}>Profile Information</h3>
        <div className="grid grid-2 gap-4">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" value={profile.name} onChange={e => setProfile(p => ({...p, name: e.target.value}))} id="settings-name-input" />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" value={user?.email || ''} disabled style={{ opacity: 0.5 }} />
          </div>
          <div className="form-group">
            <label className="form-label">Country</label>
            <input className="form-input" value={profile.country} onChange={e => setProfile(p => ({...p, country: e.target.value}))} placeholder="e.g. United Kingdom" />
          </div>
          <div className="form-group">
            <label className="form-label">Golf Handicap</label>
            <input type="number" className="form-input" value={profile.handicap} onChange={e => setProfile(p => ({...p, handicap: e.target.value}))} placeholder="e.g. 18" />
          </div>
        </div>
        <button className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }} onClick={handleProfileSave} disabled={saving} id="save-profile-btn">
          {saving ? <><div className="spinner" style={{width:18,height:18}} /> Saving...</> : 'Save Profile'}
        </button>
      </div>

      {/* Subscription */}
      <div className="card" style={{ marginBottom: 'var(--space-5)' }}>
        <h3 style={{ fontSize: '1rem', margin: '0 0 var(--space-4)' }}>Subscription</h3>
        <div className="grid grid-3 gap-4" style={{ marginBottom: 'var(--space-5)' }}>
          <div><div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Status</div>
            {user?.subscriptionStatus === 'active' ? <span className="badge badge-success">Active</span> : <span className="badge badge-muted">{user?.subscriptionStatus || 'Inactive'}</span>}
          </div>
          <div><div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Plan</div>
            <strong>{user?.subscriptionPlan || '—'}</strong>
          </div>
          <div><div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Expires</div>
            <strong>{expiry}</strong>
          </div>
        </div>
        {user?.subscriptionStatus === 'active' && (
          <button className="btn btn-outline btn-sm" onClick={handleCancel} disabled={cancelling} style={{ borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }} id="cancel-sub-btn">
            {cancelling ? 'Cancelling...' : '❌ Cancel Subscription'}
          </button>
        )}
        {user?.subscriptionStatus !== 'active' && (
          <a href="/pricing" className="btn btn-primary btn-sm">Subscribe Now</a>
        )}
      </div>

      {/* Change Password */}
      <div className="card" style={{ marginBottom: 'var(--space-5)' }}>
        <h3 style={{ fontSize: '1rem', margin: '0 0 var(--space-5)' }}>Change Password</h3>
        <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', maxWidth: 400 }}>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input type="password" className="form-input" value={pwForm.currentPassword} onChange={e => setPwForm(p => ({...p, currentPassword: e.target.value}))} required id="current-password-input" />
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input type="password" className="form-input" value={pwForm.newPassword} onChange={e => setPwForm(p => ({...p, newPassword: e.target.value}))} required id="new-password-input" />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input type="password" className="form-input" value={pwForm.confirm} onChange={e => setPwForm(p => ({...p, confirm: e.target.value}))} required id="confirm-password-input" />
          </div>
          <button type="submit" className="btn btn-outline btn-sm" style={{ width: 'fit-content' }} id="change-password-btn">Change Password</button>
        </form>
      </div>
    </div>
  );
}
