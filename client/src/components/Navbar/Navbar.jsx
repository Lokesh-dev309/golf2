import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { unreadCount, notifications, markAllRead, markOneRead } = useNotifications();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const notifRef = useRef(null);
  const userRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const typeIcon = (type) => ({ info: 'ℹ️', success: '✅', warning: '⚠️', draw: '🎱' }[type] || 'ℹ️');

  return (
    <nav className="navbar">
      <div className="navbar-inner container-wide">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <div className="logo-icon">⛳</div>
          <span className="logo-text">Golf<span className="logo-accent">Charity</span></span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="navbar-links">
          <NavLink to="/charities" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Charities</NavLink>
          <NavLink to="/draws" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Draws</NavLink>
          <NavLink to="/pricing" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Pricing</NavLink>
        </div>

        {/* Right side */}
        <div className="navbar-actions">
          {user ? (
            <>
              {/* Notification Bell */}
              <div className="notif-wrapper" ref={notifRef}>
                <button className="btn btn-icon btn-ghost notif-btn" id="notification-bell" onClick={() => { setNotifOpen(o => !o); setUserOpen(false); }}>
                  <span className="bell-icon">🔔</span>
                  {unreadCount > 0 && <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
                </button>
                {notifOpen && (
                  <div className="notif-dropdown">
                    <div className="notif-header">
                      <span>Notifications</span>
                      {unreadCount > 0 && <button className="notif-mark-all" onClick={markAllRead}>Mark all read</button>}
                    </div>
                    <div className="notif-list">
                      {notifications.length === 0 ? (
                        <div className="notif-empty">No notifications yet</div>
                      ) : notifications.slice(0, 10).map(n => (
                        <div key={n._id} className={`notif-item ${n.read ? '' : 'unread'}`} onClick={() => markOneRead(n._id)}>
                          <span className="notif-icon">{typeIcon(n.type)}</span>
                          <div className="notif-body">
                            <p className="notif-message">{n.message}</p>
                            <span className="notif-time">{new Date(n.createdAt).toLocaleDateString('en-GB')}</span>
                          </div>
                          {!n.read && <div className="notif-dot" />}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* User Menu */}
              <div className="user-wrapper" ref={userRef}>
                <button className="user-btn" id="user-menu-btn" onClick={() => { setUserOpen(o => !o); setNotifOpen(false); }}>
                  <div className="user-avatar">{user.name?.[0]?.toUpperCase()}</div>
                  <span className="user-name">{user.name?.split(' ')[0]}</span>
                  <span className="chevron">▾</span>
                </button>
                {userOpen && (
                  <div className="user-dropdown">
                    <div className="user-info">
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                      {user.subscriptionStatus === 'active'
                        ? <span className="badge badge-success" style={{marginTop: 4}}>Active Member</span>
                        : <span className="badge badge-muted" style={{marginTop: 4}}>No Subscription</span>}
                    </div>
                    <div className="dropdown-divider" />
                    <Link to="/dashboard" className="dropdown-item" onClick={() => setUserOpen(false)}>📊 Dashboard</Link>
                    <Link to="/dashboard/scores" className="dropdown-item" onClick={() => setUserOpen(false)}>⛳ My Scores</Link>
                    <Link to="/dashboard/draws" className="dropdown-item" onClick={() => setUserOpen(false)}>🎱 Draws</Link>
                    <Link to="/dashboard/settings" className="dropdown-item" onClick={() => setUserOpen(false)}>⚙️ Settings</Link>
                    {user.role === 'admin' && <>
                      <div className="dropdown-divider" />
                      <Link to="/admin" className="dropdown-item admin-link" onClick={() => setUserOpen(false)}>🛠️ Admin Panel</Link>
                    </>}
                    <div className="dropdown-divider" />
                    <button className="dropdown-item danger" onClick={handleLogout}>🚪 Log Out</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Log In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}

          {/* Hamburger */}
          <button className="hamburger" onClick={() => setMenuOpen(o => !o)} aria-label="Menu">
            <span className={`ham-line ${menuOpen ? 'open' : ''}`} />
            <span className={`ham-line ${menuOpen ? 'open' : ''}`} />
            <span className={`ham-line ${menuOpen ? 'open' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="mobile-menu">
          <NavLink to="/charities" className="mobile-link" onClick={() => setMenuOpen(false)}>Charities</NavLink>
          <NavLink to="/draws" className="mobile-link" onClick={() => setMenuOpen(false)}>Draws</NavLink>
          <NavLink to="/pricing" className="mobile-link" onClick={() => setMenuOpen(false)}>Pricing</NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard" className="mobile-link" onClick={() => setMenuOpen(false)}>Dashboard</NavLink>
              {user.role === 'admin' && <NavLink to="/admin" className="mobile-link" onClick={() => setMenuOpen(false)}>Admin</NavLink>}
              <button className="mobile-link" style={{textAlign:'left'}} onClick={() => { handleLogout(); setMenuOpen(false); }}>Log Out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="mobile-link" onClick={() => setMenuOpen(false)}>Log In</Link>
              <Link to="/register" className="btn btn-primary btn-full" style={{marginTop: 8}} onClick={() => setMenuOpen(false)}>Get Started</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
