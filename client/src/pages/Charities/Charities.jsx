import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as api from '../../api';
import './Charities.css';

const CATEGORIES = ['all', 'health', 'environment', 'education', 'children', 'sports', 'community', 'animals', 'other'];

export default function Charities() {
  const [charities, setCharities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (category !== 'all') params.category = category;
    api.getCharities(params)
      .then(r => setCharities(r.data.charities))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, category]);

  const categoryColors = { health: '#EF4444', environment: '#10B981', education: '#3B82F6', children: '#F59E0B', sports: '#8B5CF6', community: '#06B6D4', animals: '#F97316', other: '#6B7280' };

  return (
    <div className="charities-page">
      <div className="container">
        <div className="page-header">
          <div className="section-tag" style={{ marginBottom: 'var(--space-4)' }}>❤️ Charity Directory</div>
          <h1>Support causes <span className="gradient-text-charity">that matter</span></h1>
          <p>Choose from our carefully curated list of UK charities. Your subscription contribution goes directly to the one you select.</p>
        </div>

        {/* Search + Filter */}
        <div className="charities-filter">
          <input
            type="text"
            className="form-input charity-search"
            placeholder="🔍 Search charities..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            id="charity-search-input"
          />
          <div className="category-tabs">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`cat-tab ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
                style={category === cat && cat !== 'all' ? { borderColor: categoryColors[cat], color: categoryColors[cat], background: `${categoryColors[cat]}15` } : {}}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="charities-grid">
            {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 280 }} />)}
          </div>
        ) : charities.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <h3>No charities found</h3>
            <p>Try a different search term or category</p>
          </div>
        ) : (
          <div className="charities-grid">
            {charities.map(c => (
              <Link key={c._id} to={`/charities/${c.slug}`} className="charity-list-card card">
                {c.featured && <div className="featured-ribbon">⭐ Featured</div>}
                <div className="charity-list-header">
                  <div className="charity-cat-dot" style={{ background: categoryColors[c.category] || '#6B7280' }} />
                  <span className="charity-cat-label">{c.category}</span>
                </div>
                <h3 className="charity-list-name">{c.name}</h3>
                <p className="charity-list-desc">{c.shortDescription}</p>
                {c.events?.length > 0 && (
                  <div className="charity-event-preview">
                    📅 {new Date(c.events[0].date).toLocaleDateString('en-GB')} — {c.events[0].title}
                  </div>
                )}
                <div className="charity-list-footer">
                  <span className="charity-subs">
                    {c.totalSubscribers > 0 ? `${c.totalSubscribers} supporters` : 'Be the first!'}
                  </span>
                  <span className="charity-visit">View profile →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
