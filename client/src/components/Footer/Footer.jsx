import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner container-wide">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="footer-logo">
              <span className="logo-icon">⛳</span>
              <span className="logo-text">Golf<span className="logo-accent">Charity</span></span>
            </div>
            <p>Play golf. Win big. Give back. The UK's first subscription golf platform that makes every score matter.</p>
            <div className="footer-stats">
              <div className="footer-stat"><strong>8</strong><span>Charities</span></div>
              <div className="footer-stat"><strong>Monthly</strong><span>Draws</span></div>
              <div className="footer-stat"><strong>£0</strong><span>Hidden fees</span></div>
            </div>
          </div>
          <div className="footer-links">
            <div className="footer-col">
              <h4>Platform</h4>
              <Link to="/charities">Charities</Link>
              <Link to="/draws">Draw Results</Link>
              <Link to="/pricing">Pricing</Link>
              <Link to="/register">Join Now</Link>
            </div>
            <div className="footer-col">
              <h4>Account</h4>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/dashboard/scores">My Scores</Link>
              <Link to="/dashboard/charity">My Charity</Link>
              <Link to="/dashboard/winnings">Winnings</Link>
            </div>
            <div className="footer-col">
              <h4>Legal</h4>
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
              <a href="#">Cookie Policy</a>
              <a href="#">Draw Rules</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} GolfCharity. All rights reserved.</p>
          <p>Built with ❤️ for the golf community</p>
        </div>
      </div>
    </footer>
  );
}
