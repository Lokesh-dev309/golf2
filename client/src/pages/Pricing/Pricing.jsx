import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import * as api from '../../api';
import './Pricing.css';

export default function Pricing() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const plans = [
    {
      id: 'monthly',
      name: 'Monthly',
      price: '£9.99',
      period: '/month',
      saving: null,
      features: [
        '1 draw entry per month',
        'Enter up to 5 Stableford scores',
        'Choose your charity recipient',
        'Min. 10% goes to your charity',
        '~30% contributes to prize pool',
        'Full dashboard access',
        'Cancel anytime',
      ],
      cta: 'Start Monthly',
      highlight: false,
    },
    {
      id: 'yearly',
      name: 'Annual',
      price: '£99.90',
      period: '/year',
      saving: 'Save £19.98 vs monthly',
      features: [
        '12 draw entries per year',
        'Enter up to 5 Stableford scores',
        'Choose your charity recipient',
        'Min. 10% goes to your charity',
        '~30% contributes to prize pool',
        'Full dashboard access',
        'Priority support',
        'Cancel anytime',
      ],
      cta: 'Start Annual Plan',
      highlight: true,
    },
  ];

  const handleSubscribe = async (planId) => {
    if (!user) { navigate('/register'); return; }
    if (user.subscriptionStatus === 'active') { navigate('/dashboard'); return; }
    setLoading(planId);
    setError('');
    try {
      await api.checkout(planId);
      await refreshUser();
      setSuccess(`🎉 You're now subscribed on the ${planId} plan! Welcome to GolfCharity.`);
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Subscription failed. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="pricing-page">
      <div className="pricing-bg"><div className="pricing-orb" /></div>
      <div className="container">
        <div className="section-header" style={{ paddingTop: 'var(--space-16)' }}>
          <div className="section-tag">💎 Subscription Plans</div>
          <h1>Simple, transparent pricing</h1>
          <p>Every penny is accounted for — prize pool, charity, and platform. No surprises.</p>
        </div>

        {success && <div className="pricing-success">{success}</div>}
        {error && <div className="pricing-error">{error}</div>}

        <div className="pricing-grid">
          {plans.map(plan => (
            <div key={plan.id} className={`pricing-card card ${plan.highlight ? 'highlight' : ''}`}>
              {plan.highlight && <div className="popular-badge">Most Popular</div>}
              {plan.saving && <div className="saving-tag">{plan.saving}</div>}
              <div className="plan-name">{plan.name}</div>
              <div className="plan-price">
                <span className="price-amount">{plan.price}</span>
                <span className="price-period">{plan.period}</span>
              </div>
              <ul className="plan-features">
                {plan.features.map((f, i) => (
                  <li key={i}><span className="feat-check">✓</span>{f}</li>
                ))}
              </ul>
              <button
                className={`btn btn-full ${plan.highlight ? 'btn-gold' : 'btn-outline'}`}
                onClick={() => handleSubscribe(plan.id)}
                disabled={loading !== null || (user?.subscriptionStatus === 'active')}
                id={`subscribe-${plan.id}-btn`}
              >
                {loading === plan.id
                  ? <><div className="spinner" style={{width:18,height:18}} /> Processing...</>
                  : user?.subscriptionStatus === 'active'
                    ? 'Already Subscribed ✓'
                    : plan.cta}
              </button>
            </div>
          ))}
        </div>

        {/* Breakdown */}
        <div className="pricing-breakdown">
          <h3>How your subscription is split</h3>
          <div className="breakdown-bars">
            <div className="breakdown-bar">
              <div className="bar-fill" style={{ width: '30%', background: 'var(--gradient-primary)' }} />
              <span>~30% Prize Pool</span>
            </div>
            <div className="breakdown-bar">
              <div className="bar-fill" style={{ width: '10%', background: 'var(--gradient-charity)' }} />
              <span>10%+ Charity</span>
            </div>
            <div className="breakdown-bar">
              <div className="bar-fill" style={{ width: '60%', background: 'rgba(255,255,255,0.06)' }} />
              <span>Platform & Operations</span>
            </div>
          </div>
          <p style={{ fontSize: '0.82rem', marginTop: 'var(--space-4)', textAlign: 'center' }}>
            Based on monthly plan. Charity % can be increased at any time in your dashboard.
          </p>
        </div>

        <div className="pricing-faq">
          <h3>Frequently Asked Questions</h3>
          <div className="faq-grid">
            {[
              { q: 'When do draws happen?', a: 'Monthly draws run at the end of each calendar month. Results are published in the Draws section.' },
              { q: 'How are winners verified?', a: 'Winners must upload a screenshot of their golf scores from their platform. Admin reviews and approves within 48 hours.' },
              { q: 'What if the jackpot is unclaimed?', a: 'If no player matches all 5 numbers, the 5-match jackpot rolls over to the next month and grows!' },
              { q: 'Can I change my charity?', a: 'Yes! You can update your chosen charity anytime from your dashboard. Changes take effect from the next billing cycle.' },
            ].map((faq, i) => (
              <div key={i} className="faq-item card">
                <strong>{faq.q}</strong>
                <p>{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
