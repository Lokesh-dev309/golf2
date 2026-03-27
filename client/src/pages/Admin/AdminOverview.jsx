import { useState, useEffect } from 'react';
import * as api from '../../api';

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAdminStats().then(r => setStats(r.data.stats)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div><h1 className="admin-page-title">📊 Overview</h1><div className="skeleton" style={{ height: 300 }} /></div>;

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: '👥', color: 'var(--color-primary)' },
    { label: 'Active Subscribers', value: stats?.activeUsers || 0, icon: '✅', color: 'var(--color-accent)' },
    { label: 'Published Draws', value: stats?.totalDraws || 0, icon: '🎱', color: 'var(--color-secondary)' },
    { label: 'Active Charities', value: stats?.totalCharities || 0, icon: '❤️', color: '#EF4444' },
    { label: 'Total Revenue', value: `£${((stats?.totalRevenue || 0) / 100).toFixed(2)}`, icon: '💷', color: 'var(--color-secondary)' },
    { label: 'Total Prize Pool', value: `£${((stats?.totalPrizePool || 0) / 100).toFixed(2)}`, icon: '🏆', color: 'var(--color-primary)' },
    { label: 'Charity Contributions', value: `£${((stats?.totalCharity || 0) / 100).toFixed(2)}`, icon: '❤️', color: 'var(--color-accent)' },
  ];

  return (
    <div>
      <h1 className="admin-page-title">📊 Admin Overview</h1>
      <div className="grid grid-4 gap-4" style={{ marginBottom: 'var(--space-8)' }}>
        {statCards.map((s, i) => (
          <div key={i} className="stat-card" style={{ borderLeft: `3px solid ${s.color}` }}>
            <div style={{ fontSize: '1.5rem' }}>{s.icon}</div>
            <div className="stat-value" style={{ fontSize: '1.5rem', color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <h3 style={{ fontSize: '1rem', margin: '0 0 var(--space-4)' }}>Quick Actions</h3>
        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <a href="/admin/draws" className="btn btn-primary btn-sm" id="admin-new-draw-btn">🎱 Create New Draw</a>
          <a href="/admin/users" className="btn btn-outline btn-sm">👥 Manage Users</a>
          <a href="/admin/winners" className="btn btn-outline btn-sm">🏆 Review Winners</a>
          <a href="/admin/charities" className="btn btn-outline btn-sm">❤️ Manage Charities</a>
        </div>
      </div>
    </div>
  );
}
