import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, CheckCircle2, Plus, Terminal, ClipboardCheck, X } from 'lucide-react';
import { apiClient } from '../api/client';
import { HighlightedCodeBlock } from '../components/CodeEditor';

export default function LanguageDetailPage() {
  const { slug } = useParams();
  const [language, setLanguage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    title: '',
    category: 'Clean Code',
    level: 'Intermediate',
    summary: '',
    badCode: '',
    goodCode: '',
    whyItMatters: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    apiClient
      .getLanguage(slug)
      .then((res) => setLanguage(res.language))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleAddPractice = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiClient.addPractice(slug, form);
      setLanguage(res.language);
      setShowAdd(false);
      setForm({
        title: '',
        category: 'Clean Code',
        level: 'Intermediate',
        summary: '',
        badCode: '',
        goodCode: '',
        whyItMatters: '',
      });
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="card muted">Loading language guide...</div>;
  if (error || !language) return <div className="card badge-danger">{error || 'Language not found.'}</div>;

  return (
    <div>
      <Link to="/languages" className="btn btn-sm btn-ghost" style={{ marginBottom: '1rem' }}>
        <ArrowLeft size={15} /> Back to Languages
      </Link>

      <div className="card" style={{ marginBottom: '1.5rem', borderColor: `${language.accentColor}44` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <span
                style={{
                  fontWeight: 800,
                  padding: '0.4rem 0.8rem',
                  borderRadius: '10px',
                  background: `${language.accentColor}22`,
                  color: language.accentColor,
                  border: `1px solid ${language.accentColor}55`,
                }}
              >
                {language.badge}
              </span>
              <h1 style={{ margin: 0 }}>{language.name} Best Practices</h1>
            </div>
            <p className="muted" style={{ margin: '0.4rem 0 0.85rem', maxWidth: '780px' }}>
              {language.description}
            </p>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              <span className="badge badge-accent">{language.category}</span>
              {language.paradigms.map((p) => (
                <span key={p} className="badge">{p}</span>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Link to={`/learn?lang=${language.slug}`} className="btn btn-primary btn-sm">
              Start Learning Path
            </Link>
            <Link to={`/arena?lang=${language.slug}`} className="btn btn-sm">
              <Terminal size={15} /> Practice in Arena
            </Link>
            <Link to={`/tests?lang=${language.slug}`} className="btn btn-sm">
              <ClipboardCheck size={15} /> Skill Test
            </Link>
            <button type="button" className="btn btn-sm" onClick={() => setShowAdd(true)}>
              <Plus size={15} /> Add Practice
            </button>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.75rem', borderColor: 'rgba(245, 158, 11, 0.35)' }}>
        <h3 style={{ margin: '0 0 0.65rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fbbf24' }}>
          <AlertTriangle size={18} /> Common {language.name} Pitfalls to Avoid
        </h3>
        <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#cbd5e1', display: 'grid', gap: '0.35rem' }}>
          {language.commonPitfalls.map((pitfall, idx) => (
            <li key={idx}>{pitfall}</li>
          ))}
        </ul>
      </div>

      <div style={{ display: 'grid', gap: '1.25rem' }}>
        {language.practices.map((item) => (
          <article key={item.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{item.title}</h2>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <span className="badge badge-accent">{item.category}</span>
                <span className="badge">{item.level}</span>
              </div>
            </div>
            <p className="muted" style={{ margin: '0 0 1rem' }}>{item.summary}</p>

            <div className="grid grid-2" style={{ marginBottom: '1rem' }}>
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fb7185', marginBottom: '0.35rem' }}>
                  ✕ Avoid (Anti-Pattern)
                </div>
                <HighlightedCodeBlock code={item.badCode} language={language.slug} className="code-block-bad" />
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#34d399', marginBottom: '0.35rem' }}>
                  ✓ Prefer (Clean Practice)
                </div>
                <HighlightedCodeBlock code={item.goodCode} language={language.slug} className="code-block-good" />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', fontSize: '0.9rem', color: '#cbd5e1' }}>
              <CheckCircle2 size={17} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>
                <strong>Why it matters:</strong> {item.whyItMatters}
              </span>
            </div>
          </article>
        ))}
      </div>

      {showAdd && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0 }}>Contribute {language.name} Practice</h3>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => setShowAdd(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAddPractice} style={{ display: 'grid', gap: '0.85rem' }}>
              <input
                className="input"
                placeholder="Practice title (e.g. Prefer readonly arrays)"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
              <div className="grid grid-2">
                <input
                  className="input"
                  placeholder="Category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  required
                />
                <select
                  className="select"
                  value={form.level}
                  onChange={(e) => setForm({ ...form, level: e.target.value })}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <input
                className="input"
                placeholder="Short summary"
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                required
              />
              <textarea
                className="textarea"
                rows={3}
                placeholder="Anti-pattern (bad code)"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}
                value={form.badCode}
                onChange={(e) => setForm({ ...form, badCode: e.target.value })}
                required
              />
              <textarea
                className="textarea"
                rows={3}
                placeholder="Recommended clean code"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}
                value={form.goodCode}
                onChange={(e) => setForm({ ...form, goodCode: e.target.value })}
                required
              />
              <textarea
                className="textarea"
                rows={2}
                placeholder="Why does this practice matter?"
                value={form.whyItMatters}
                onChange={(e) => setForm({ ...form, whyItMatters: e.target.value })}
                required
              />
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving to API...' : 'Publish Best Practice'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
