import { useState, useEffect } from 'react';
import * as api from '../../api';

export default function AdminReports() {
  const [stats, setStats] = useState(null);
  const [drawReport, setDrawReport] = useState([]);
  const [charityReport, setCharityReport] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getAdminStats(),
      api.getDrawsReport(),
      api.getCharitiesReport(),
    ]).then(([s, d, c]) => {
      setStats(s.data.stats);
      setDrawReport(d.data.draws);
      setCharityReport(c.data.stats);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div><h1 className="admin-page-title">📈 Reports</h1><div className="skeleton" style={{ height: 300 }} /></div>;

  return (
    <div>
      <h1 className="admin-page-title">📈 Reports & Analytics</h1>

      {/* Summary */}
      <div className="grid grid-4 gap-4" style={{ marginBottom: 'var(--space-8)' }}>
        {[
          { label: 'Active Subscribers', value: stats?.activeUsers, icon: '✅' },
          { label: 'Total Revenue', value: `£${((stats?.totalRevenue||0)/100).toFixed(2)}`, icon: '💷' },
          { label: 'Prize Pool Total', value: `£${((stats?.totalPrizePool||0)/100).toFixed(2)}`, icon: '🏆' },
          { label: 'Charity Distributed', value: `£${((stats?.totalCharity||0)/100).toFixed(2)}`, icon: '❤️' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div style={{ fontSize: '1.5rem' }}>{s.icon}</div>
            <div className="stat-value" style={{ fontSize: '1.5rem' }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Charity Distribution */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <h3 style={{ fontSize: '1rem', margin: '0 0 var(--space-4)' }}>Charity Contribution Distribution</h3>
        {charityReport.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No data yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {charityReport.map((c, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                <div style={{ width: 160, fontSize: '0.85rem', fontWeight: 600, flexShrink: 0 }}>{c.charity?.name || 'Unassigned'}</div>
                <div style={{ flex: 1, background: 'var(--bg-elevated)', borderRadius: 'var(--radius-full)', height: 28, overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: 'var(--gradient-charity)', borderRadius: 'var(--radius-full)', width: `${Math.min(100, (c.total / (charityReport[0]?.total || 1)) * 100)}%`, transition: 'width 1s ease', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 10 }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#fff' }}>£{(c.total/100).toFixed(2)}</span>
                  </div>
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', width: 60, textAlign: 'right' }}>{c.count} subs</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Draw Statistics */}
      <div className="card">
        <h3 style={{ fontSize: '1rem', margin: '0 0 var(--space-4)' }}>Draw Statistics</h3>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Draw</th><th>Participants</th><th>Pool</th><th>Winners</th><th>Draw Type</th><th>Published</th></tr>
            </thead>
            <tbody>
              {drawReport.map(d => (
                <tr key={d._id}>
                  <td data-label="Draw">{new Date(0, d.month - 1).toLocaleString('default', { month: 'long' })} {d.year}</td>
                  <td data-label="Participants">{d.activeSubscribersAtDraw}</td>
                  <td data-label="Pool" style={{ color: 'var(--color-secondary)', fontWeight: 700 }}>£{((d.prizePool?.total||0)/100).toFixed(2)}</td>
                  <td data-label="Winners">{d.winners?.length || 0}</td>
                  <td data-label="Draw Type"><span className="badge badge-muted">{d.drawType}</span></td>
                  <td data-label="Published" style={{ fontSize: '0.8rem' }}>{d.publishedAt ? new Date(d.publishedAt).toLocaleDateString('en-GB') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
