import { Outlet, NavLink } from 'react-router-dom';
import './Admin.css';

const navItems = [
  { to: '/admin', label: '📊 Overview', end: true, id: 'admin-nav-overview' },
  { to: '/admin/users', label: '👥 Users', id: 'admin-nav-users' },
  { to: '/admin/draws', label: '🎱 Draws', id: 'admin-nav-draws' },
  { to: '/admin/player-draw', label: '🎰 Gift Draw & Subs', id: 'admin-nav-player-draw' },
  { to: '/admin/charities', label: '❤️ Charities', id: 'admin-nav-charities' },
  { to: '/admin/winners', label: '🏆 Winners', id: 'admin-nav-winners' },
  { to: '/admin/reports', label: '📈 Reports', id: 'admin-nav-reports' },
];

export default function AdminLayout() {
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-title">
          <span>🛠️</span> Admin Panel
        </div>
        <nav className="admin-nav">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end}
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
              id={item.id}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div style={{ marginTop: 'auto', paddingTop: 'var(--space-4)' }}>
          <NavLink to="/dashboard" className="admin-nav-item">← Back to Dashboard</NavLink>
        </div>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
