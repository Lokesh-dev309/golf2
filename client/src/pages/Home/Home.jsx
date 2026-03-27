import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import * as api from '../../api';
import './Home.css';

function useCountUp(target, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef(false);
  useEffect(() => {
    if (ref.current) return;
    ref.current = true;
    const steps = 60;
    const step = target / steps;
    let cur = 0;
    const timer = setInterval(() => {
      cur = Math.min(cur + step, target);
      setCount(Math.floor(cur));
      if (cur >= target) clearInterval(timer);
    }, duration / steps);
    return () => clearInterval(timer);
  }, [target, duration]);
  return count;
}

export default function Home() {
  const [featuredCharities, setFeaturedCharities] = useState([]);
  const [currentDraw, setCurrentDraw] = useState(null);

  useEffect(() => {
    api.getFeaturedCharities().then(r => setFeaturedCharities(r.data.charities)).catch(() => {});
    api.getCurrentDraw().then(r => setCurrentDraw(r.data.draw)).catch(() => {});
  }, []);

  const members = useCountUp(2847);
  const raised = useCountUp(184920);
  const paid = useCountUp(62400);

  const steps = [
    { icon: '📋', step: '01', title: 'Subscribe', desc: 'Choose your monthly or yearly plan. A portion goes straight to prize pools and your chosen charity.' },
    { icon: '⛳', step: '02', title: 'Enter Scores', desc: 'Log your last 5 Stableford golf scores. The system keeps rolling — newest in, oldest out.' },
    { icon: '🎱', step: '03', title: 'Enter the Draw', desc: 'Monthly draws match your 5 scores against 5 drawn numbers. Match 3, 4, or all 5 to win.' },
    { icon: '❤️', step: '04', title: 'Give Back', desc: 'Your chosen charity receives a portion of every subscription. You play, they benefit.' },
  ];

  const prizes = [
    { match: '5 Numbers', share: '40%', label: 'JACKPOT', note: 'Rolls over if unclaimed!', gradient: 'var(--gradient-gold)', glow: 'var(--glow-gold)' },
    { match: '4 Numbers', share: '35%', label: 'SECOND TIER', note: 'Split equally among winners', gradient: 'var(--gradient-primary)', glow: 'var(--glow-primary)' },
    { match: '3 Numbers', share: '25%', label: 'THIRD TIER', note: 'Multiple winners possible', gradient: 'var(--gradient-charity)', glow: 'var(--glow-charity)' },
  ];

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-orb orb-1" />
          <div className="hero-orb orb-2" />
          <div className="hero-orb orb-3" />
        </div>
        <div className="container hero-content">
          <div className="hero-tag section-tag animate-fade-up">
            <div className="glow-dot" />
            Monthly Draw Now Live
          </div>
          <h1 className="hero-title animate-fade-up" style={{ animationDelay: '0.1s' }}>
            Play Golf.<br />
            <span className="gradient-text">Win Big.</span><br />
            Give Back.
          </h1>
          <p className="hero-subtitle animate-fade-up" style={{ animationDelay: '0.2s' }}>
            The UK's first subscription golf platform where your Stableford scores enter you into monthly prize draws — and your subscription supports the charities you love.
          </p>
          <div className="hero-actions animate-fade-up" style={{ animationDelay: '0.3s' }}>
            <Link to="/register" className="btn btn-gold btn-lg">Start Playing → Join the Draw</Link>
            <Link to="/draws" className="btn btn-outline btn-lg">View Latest Draw</Link>
          </div>
          <div className="hero-stats animate-fade-up" style={{ animationDelay: '0.4s' }}>
            <div className="hero-stat">
              <strong>{members.toLocaleString()}</strong>
              <span>Active Members</span>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat">
              <strong>£{(raised / 100).toLocaleString()}</strong>
              <span>Raised for Charity</span>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat">
              <strong>£{(paid / 100).toLocaleString()}</strong>
              <span>In Prize Winnings</span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section how-it-works">
        <div className="container">
          <div className="section-header">
            <div className="section-tag"><span>Simple</span> How It Works</div>
            <h2>Four steps to <span className="gradient-text">change everything</span></h2>
            <p>No complicated rules. No hidden fees. Just play golf, support charity, and win.</p>
          </div>
          <div className="steps-grid">
            {steps.map((s, i) => (
              <div key={i} className="step-card card animate-fade-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="step-number">{s.step}</div>
                <div className="step-icon">{s.icon}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Prize Pool */}
      <section className="section prize-section">
        <div className="prize-bg">
          <div className="prize-orb" />
        </div>
        <div className="container">
          <div className="section-header">
            <div className="section-tag">💰 Prize Pool</div>
            <h2>Three tiers. <span className="gradient-text-gold">Real money.</span></h2>
            <p>Match 3, 4, or all 5 numbers to win your share of the monthly prize pool. Jackpot rolls over if unclaimed.</p>
          </div>
          <div className="prize-grid">
            {prizes.map((p, i) => (
              <div key={i} className="prize-card" style={{ '--prize-gradient': p.gradient, '--prize-glow': p.glow }}>
                <div className="prize-badge">{p.label}</div>
                <div className="prize-match">{p.match}</div>
                <div className="prize-share">{p.share}</div>
                <div className="prize-label">of Prize Pool</div>
                <p className="prize-note">{p.note}</p>
              </div>
            ))}
          </div>

          {currentDraw && (
            <div className="draw-live-banner">
              <div className="draw-live-left">
                <div className="live-dot" /><strong>Latest Draw Results</strong>
                <span>{new Date(0, currentDraw.month - 1).toLocaleString('default', { month: 'long' })} {currentDraw.year}</span>
              </div>
              {currentDraw.drawNumbers?.length ? (
                <div className="draw-numbers">
                  {currentDraw.drawNumbers.map((n, i) => (
                    <div key={i} className="draw-number">{n}</div>
                  ))}
                </div>
              ) : <span style={{color:'var(--text-muted)'}}>Draw pending...</span>}
              <Link to="/draws" className="btn btn-outline btn-sm">Full Results →</Link>
            </div>
          )}
        </div>
      </section>

      {/* Charity Spotlight */}
      {featuredCharities.length > 0 && (
        <section className="section charity-section">
          <div className="container">
            <div className="section-header">
              <div className="section-tag">❤️ Charity Impact</div>
              <h2>You play. <span className="gradient-text-charity">They benefit.</span></h2>
              <p>Every subscription sends real money to charities making a difference. You choose where it goes.</p>
            </div>
            <div className="charity-spotlight-grid">
              {featuredCharities.map((c, i) => (
                <Link key={c._id} to={`/charities/${c.slug}`} className={`charity-card card ${i === 0 ? 'charity-featured' : ''}`}>
                  <div className="charity-category-badge">{c.category}</div>
                  <h3>{c.name}</h3>
                  <p>{c.shortDescription}</p>
                  {c.events?.length > 0 && (
                    <div className="charity-event">
                      📅 Next event: {new Date(c.events[0].date).toLocaleDateString('en-GB')} — {c.events[0].title}
                    </div>
                  )}
                  <span className="charity-link">Learn more →</span>
                </Link>
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: 'var(--space-8)' }}>
              <Link to="/charities" className="btn btn-outline">Browse All 8 Charities</Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="section cta-section">
        <div className="container">
          <div className="cta-card">
            <div className="cta-orb" />
            <div className="section-tag" style={{ margin: '0 auto var(--space-4)', display: 'inline-flex' }}>🏌️ Ready to Play?</div>
            <h2>Join thousands of golfers<br />making a difference</h2>
            <p>From £9.99/month. Cancel anytime. Your first draw entry is included.</p>
            <div className="cta-actions">
              <Link to="/register" className="btn btn-gold btn-lg">Start Your Subscription</Link>
              <Link to="/pricing" className="btn btn-ghost btn-lg">View Pricing →</Link>
            </div>
            <div className="cta-assurance">
              <span>✅ Cancel anytime</span>
              <span>✅ Prizes paid out monthly</span>
              <span>✅ 10% minimum to charity</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
