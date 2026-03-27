import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import * as api from '../../api';
import './CharityProfile.css';

export default function CharityProfile() {
  const { slug } = useParams();
  const [charity, setCharity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCharity(slug)
      .then(r => setCharity(r.data.charity))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="flex-center" style={{ height: 400 }}><div className="spinner" style={{ width: 40, height: 40 }} /></div>;
  if (!charity) return <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}><h2>Charity not found</h2><Link to="/charities" className="btn btn-outline" style={{ marginTop: 16 }}>Back to Charities</Link></div>;

  return (
    <div className="charity-profile-page">
      <div className="charity-hero">
        <div className="charity-hero-bg" />
        <div className="container">
          <Link to="/charities" className="back-link">← Back to Charities</Link>
          <div className="charity-hero-content">
            <div className="charity-meta">
              <span className="badge badge-primary">{charity.category}</span>
              {charity.featured && <span className="badge badge-warning">⭐ Featured</span>}
            </div>
            <h1>{charity.name}</h1>
            <p className="charity-hero-desc">{charity.shortDescription}</p>
            {charity.website && (
              <a href={charity.website} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                🌐 Visit Website
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="container charity-profile-body">
        <div className="charity-profile-grid">
          <div className="charity-main">
            <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
              <h3 style={{ marginBottom: 'var(--space-4)' }}>About {charity.name}</h3>
              <p style={{ lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{charity.description}</p>
            </div>

            {charity.events?.length > 0 && (
              <div className="card">
                <h3 style={{ marginBottom: 'var(--space-5)' }}>Upcoming Events</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                  {charity.events.map((ev, i) => (
                    <div key={i} className="event-item">
                      <div className="event-date-box">
                        <span className="event-day">{new Date(ev.date).getDate()}</span>
                        <span className="event-month">{new Date(ev.date).toLocaleString('default', { month: 'short' })}</span>
                      </div>
                      <div className="event-details">
                        <strong>{ev.title}</strong>
                        {ev.location && <span>📍 {ev.location}</span>}
                        {ev.description && <p>{ev.description}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="charity-sidebar">
            <div className="card charity-cta-card">
              <div className="charity-impact-icon">❤️</div>
              <h3>Support this charity</h3>
              <p>Subscribe to GolfCharity and select {charity.name} as your chosen charity. A portion of every subscription goes directly to them.</p>
              <Link to="/register" className="btn btn-charity btn-full">Subscribe & Support</Link>
              <p style={{ fontSize: '0.78rem', marginTop: 'var(--space-3)', textAlign: 'center' }}>10% minimum contribution · Cancel anytime</p>
            </div>

            <div className="card" style={{ marginTop: 'var(--space-4)' }}>
              <h4 style={{ marginBottom: 'var(--space-4)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Charity Details</h4>
              <div className="charity-detail-list">
                <div className="detail-row"><span>Country</span><strong>{charity.country || 'UK'}</strong></div>
                <div className="detail-row"><span>Category</span><strong style={{ textTransform: 'capitalize' }}>{charity.category}</strong></div>
                {charity.registrationNumber && <div className="detail-row"><span>Reg No.</span><strong>{charity.registrationNumber}</strong></div>}
                <div className="detail-row"><span>Status</span><span className="badge badge-success">Active</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
