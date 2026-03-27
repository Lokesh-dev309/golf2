import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Dashboard.css';

const navItems = [
  { to: '/dashboard', label: '📊 Overview', end: true, id: 'dash-nav-overview' },
  { to: '/dashboard/scores', label: '⛳ My Scores', id: 'dash-nav-scores' },
  { to: '/dashboard/charity', label: '❤️ My Charity', id: 'dash-nav-charity' },
  { to: '/dashboard/draws', label: '🎱 Draw History', id: 'dash-nav-draws' },
  { to: '/dashboard/winnings', label: '💰 Winnings', id: 'dash-nav-winnings' },
  { to: '/dashboard/settings', label: '⚙️ Settings', id: 'dash-nav-settings' },
];

export default function DashboardLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="dash-sidebar">
        <div className="dash-user-card">
          <div className="dash-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div>
            <strong className="dash-username">{user?.name}</strong>
            <div className="dash-status">
              {user?.subscriptionStatus === 'active'
                ? <span className="badge badge-success">Active Member</span>
                : <span className="badge badge-danger">Not Subscribed</span>}
            </div>
          </div>
        </div>

        {user?.subscriptionStatus !== 'active' && (
          <div className="dash-sub-prompt">
            <p>Subscribe to enter draws and support charity!</p>
            <button className="btn btn-primary btn-sm btn-full" onClick={() => navigate('/pricing')}>Subscribe Now</button>
          </div>
        )}

        <nav className="dash-nav">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end}
              className={({ isActive }) => `dash-nav-item ${isActive ? 'active' : ''}`}
              id={item.id}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <main className="dash-main">
        <Outlet />
      </main>
    </div>
  );
}
