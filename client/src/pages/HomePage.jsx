import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Cpu, Database, Layers, Terminal, ClipboardCheck, Flame } from 'lucide-react';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function HomePage({ health }) {
  const { user } = useAuth();
  const [languages, setLanguages] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [quizzes, setQuizzes] = useState([]);

  useEffect(() => {
    Promise.all([apiClient.getLanguages(), apiClient.getChallenges(), apiClient.getQuizzes()])
      .then(([langRes, chRes, qRes]) => {
        setLanguages(langRes.languages || []);
        setChallenges(chRes.challenges || []);
        setQuizzes(qRes.quizzes || []);
      })
      .catch(() => {});
  }, []);

  const solvedCount = user?.solvedChallenges?.length || 0;

  return (
    <div>
      <section className="hero">
        <span className="badge badge-accent">
          Full-Stack MERN Platform · Express REST API + React 18 + MongoDB/Mongoose
        </span>
        <h1>Master Clean Coding Practices Across Every Language & Prove It With Live Tests.</h1>
        <p>
          Explore idiomatic best practices and anti-patterns across 10 programming languages, write and test solutions
          in our split-screen Coding Arena with custom inputs & console output, and earn XP on timed skill assessments.
        </p>
        <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
          <Link to="/learn" className="btn btn-primary">
            Start Learning Path <ArrowRight size={16} />
          </Link>
          <Link to="/arena" className="btn">
            <Terminal size={17} /> Coding Arena
          </Link>
          <Link to="/languages" className="btn">
            Clean Practices
          </Link>
          <Link to="/tests" className="btn">
            <ClipboardCheck size={17} /> Skill Tests
          </Link>
        </div>
      </section>

      <section className="grid grid-4" style={{ marginBottom: '2.25rem' }}>
        <div className="card">
          <div className="muted" style={{ fontSize: '0.84rem', marginBottom: '0.35rem' }}>Languages Covered</div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800 }}>{languages.length || 10}</div>
          <div className="muted" style={{ fontSize: '0.82rem' }}>JS, Python, TS, Java, C++, Go, Rust, C#, SQL, Ruby</div>
        </div>
        <div className="card">
          <div className="muted" style={{ fontSize: '0.84rem', marginBottom: '0.35rem' }}>Arena Challenges</div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800 }}>{challenges.length || 302}</div>
          <div className="muted" style={{ fontSize: '0.82rem' }}>
            {user ? `${solvedCount}/${challenges.length} solved · 30+ unique per language` : '30+ unique problems per language incl. SQL'}
          </div>
        </div>
        <div className="card">
          <div className="muted" style={{ fontSize: '0.84rem', marginBottom: '0.35rem' }}>Language Skill Tests</div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800 }}>{quizzes.length || 30}</div>
          <div className="muted" style={{ fontSize: '0.82rem' }}>Basic, Intermediate & Advanced (5 Coding Qs each)</div>
        </div>
        <div className="card">
          <div className="muted" style={{ fontSize: '0.84rem', marginBottom: '0.35rem' }}>Backend API Status</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#34d399', marginTop: '0.2rem' }}>
            {health?.ok ? 'Online & Healthy' : 'Connecting...'}
          </div>
          <div className="muted" style={{ fontSize: '0.82rem' }}>
            Storage: {health?.databaseMode === 'mongodb' ? 'MongoDB (Mongoose)' : 'JSON Fallback Store'}
          </div>
        </div>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <div className="section-header">
          <div>
            <h2>Featured Coding Challenges</h2>
            <p className="muted" style={{ margin: '0.25rem 0 0' }}>
              Jump straight into the split-screen IDE with starter stubs, custom test cases, and editorial solutions.
            </p>
          </div>
          <Link to="/arena" className="btn btn-sm">
            Open Full Arena <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-3">
          {challenges.slice(0, 3).map((ch) => (
            <Link key={ch.slug} to={`/arena?challenge=${ch.slug}`} className="card card-interactive">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                <span
                  className={`badge ${
                    ch.difficulty === 'Easy'
                      ? 'badge-success'
                      : ch.difficulty === 'Medium'
                        ? 'badge-warning'
                        : 'badge-danger'
                  }`}
                >
                  {ch.difficulty}
                </span>
                <span className="badge badge-accent">
                  <Flame size={12} /> +{ch.points} XP
                </span>
              </div>
              <h3 style={{ margin: '0 0 0.35rem' }}>{ch.title}</h3>
              <p className="muted" style={{ margin: '0 0 0.75rem', fontSize: '0.86rem' }}>
                {ch.category} · {ch.supportedLanguages.length} languages
              </p>
              <div style={{ color: '#38bdf8', fontSize: '0.85rem', fontWeight: 600 }}>
                Solve Problem →
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <div className="section-header">
          <div>
            <h2>All Supported Languages & Best Practices</h2>
            <p className="muted" style={{ margin: '0.25rem 0 0' }}>
              Click any language to inspect anti-pattern vs. clean-code diffs and contribute new practices.
            </p>
          </div>
          <Link to="/languages" className="btn btn-sm">
            View All 10 Languages <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-3">
          {languages.slice(0, 6).map((lang) => (
            <Link key={lang.slug} to={`/languages/${lang.slug}`} className="card card-interactive">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span
                  style={{
                    fontWeight: 800,
                    fontSize: '0.9rem',
                    padding: '0.35rem 0.65rem',
                    borderRadius: '8px',
                    background: `${lang.accentColor}22`,
                    color: lang.accentColor,
                    border: `1px solid ${lang.accentColor}55`,
                  }}
                >
                  {lang.badge}
                </span>
                <span className="badge">{lang.practices.length} practices</span>
              </div>
              <h3 style={{ margin: '0 0 0.35rem' }}>{lang.name}</h3>
              <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>
                {lang.tagline}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid grid-3">
        <div className="card">
          <Layers size={22} color="#38bdf8" />
          <h3 style={{ margin: '0.65rem 0 0.35rem' }}>Clean MERN Architecture</h3>
          <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>
            Modular Express REST API with Mongoose schemas and automatic local JSON store persistence.
          </p>
        </div>
        <div className="card">
          <Cpu size={22} color="#10b981" />
          <h3 style={{ margin: '0.65rem 0 0.35rem' }}>Real Multi-Language Runner</h3>
          <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>
            JavaScript runs in an isolated `node:vm` sandbox, TypeScript & Python run in child processes, and compiled
            languages verify structure cleanly.
          </p>
        </div>
        <div className="card">
          <Database size={22} color="#818cf8" />
          <h3 style={{ margin: '0.65rem 0 0.35rem' }}>Persistent XP & Submissions</h3>
          <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>
            Every challenge pass, custom run, quiz attempt, and contributed best practice syncs via REST APIs.
          </p>
        </div>
      </section>
    </div>
  );
}
