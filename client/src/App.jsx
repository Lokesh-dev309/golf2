import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ProtectedRoute, AdminRoute, GuestRoute } from './components/ProtectedRoute';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';

// Public pages
import Home from './pages/Home/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Pricing from './pages/Pricing/Pricing';
import Charities from './pages/Charities/Charities';
import CharityProfile from './pages/Charities/CharityProfile';
import Draws from './pages/Draws/Draws';

// Dashboard
import DashboardLayout from './pages/Dashboard/DashboardLayout';
import DashboardHome from './pages/Dashboard/DashboardHome';
import Scores from './pages/Dashboard/Scores';
import CharitySelect from './pages/Dashboard/CharitySelect';
import DrawHistory from './pages/Dashboard/DrawHistory';
import Winnings from './pages/Dashboard/Winnings';
import Settings from './pages/Dashboard/Settings';

// Admin
import AdminLayout from './pages/Admin/AdminLayout';
import AdminOverview from './pages/Admin/AdminOverview';
import AdminUsers from './pages/Admin/AdminUsers';
import AdminDraws from './pages/Admin/AdminDraws';
import AdminPlayerDraw from './pages/Admin/AdminPlayerDraw';
import AdminCharities from './pages/Admin/AdminCharities';
import AdminWinners from './pages/Admin/AdminWinners';
import AdminReports from './pages/Admin/AdminReports';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <Routes>
              {/* Public */}
              <Route path="/" element={<Home />} />
              <Route path="/charities" element={<Charities />} />
              <Route path="/charities/:slug" element={<CharityProfile />} />
              <Route path="/draws" element={<Draws />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
              <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

              {/* User Dashboard */}
              <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                <Route index element={<DashboardHome />} />
                <Route path="scores" element={<Scores />} />
                <Route path="charity" element={<CharitySelect />} />
                <Route path="draws" element={<DrawHistory />} />
                <Route path="winnings" element={<Winnings />} />
                <Route path="settings" element={<Settings />} />
              </Route>

              {/* Admin Panel */}
              <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
                <Route index element={<AdminOverview />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="draws" element={<AdminDraws />} />
                <Route path="player-draw" element={<AdminPlayerDraw />} />
                <Route path="charities" element={<AdminCharities />} />
                <Route path="winners" element={<AdminWinners />} />
                <Route path="reports" element={<AdminReports />} />
              </Route>

              {/* 404 */}
              <Route path="*" element={
                <div className="flex-center flex-col" style={{ height: '80vh', gap: 'var(--space-4)', textAlign: 'center' }}>
                  <h1 style={{ fontSize: '5rem', opacity: 0.2 }}>404</h1>
                  <h2>Page not found</h2>
                  <a href="/" className="btn btn-primary">Go Home</a>
                </div>
              } />
            </Routes>
            <Footer />
          </div>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
