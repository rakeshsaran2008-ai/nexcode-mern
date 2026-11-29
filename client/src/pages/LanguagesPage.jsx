import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, CheckCircle2 } from 'lucide-react';
import { apiClient } from '../api/client';

const CATEGORIES = [
  'All',
  'Web & Full-Stack',
  'Backend & AI',
  'Enterprise & Backend',
  'Systems & Performance',
  'Cloud & Backend',
  'Data & Databases',
  'Web & Scripting',
];

export default function LanguagesPage() {
  const [languages, setLanguages] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiClient
      .getLanguages({ category, search })
      .then((res) => setLanguages(res.languages || []))
      .finally(() => setLoading(false));
  }, [category, search]);

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 style={{ margin: '0 0 0.35rem' }}>Language Coding Practices Library</h1>
          <p className="muted" style={{ margin: 0 }}>
            Side-by-side anti-patterns, clean idioms, and performance pitfalls across 10 languages.
          </p>
        </div>
        <div style={{ position: 'relative', minWidth: '260px' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.8rem', top: '0.78rem', color: '#94a3b8' }} />
          <input
            className="input"
            style={{ paddingLeft: '2.3rem' }}
            placeholder="Search language or practice..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="filter-pills" style={{ marginBottom: '1.5rem' }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`pill ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card muted">Loading languages from API...</div>
      ) : languages.length === 0 ? (
        <div className="card muted">No languages matched your filter. Try clearing the search box.</div>
      ) : (
        <div className="grid grid-3">
          {languages.map((lang) => (
            <Link key={lang.slug} to={`/languages/${lang.slug}`} className="card card-interactive">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                <span
                  style={{
                    fontWeight: 800,
                    padding: '0.35rem 0.7rem',
                    borderRadius: '8px',
                    background: `${lang.accentColor}22`,
                    color: lang.accentColor,
                    border: `1px solid ${lang.accentColor}55`,
                  }}
                >
                  {lang.badge}
                </span>
                <span className={`badge ${lang.executionMode === 'live-sandbox' ? 'badge-success' : ''}`}>
                  {lang.executionMode === 'live-sandbox' ? 'Live Sandbox' : 'Structured Eval'}
                </span>
              </div>

              <h3 style={{ margin: '0 0 0.3rem' }}>{lang.name}</h3>
              <p className="muted" style={{ margin: '0 0 0.85rem', fontSize: '0.88rem' }}>
                {lang.tagline}
              </p>

              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                {lang.paradigms.map((p) => (
                  <span key={p} className="badge">{p}</span>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.86rem', color: '#38bdf8', fontWeight: 600 }}>
                <span>
                  <CheckCircle2 size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
                  {lang.practices.length} best practices
                </span>
                <ArrowRight size={15} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
