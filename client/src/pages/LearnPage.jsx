import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Terminal,
  ClipboardCheck,
  Play,
  ChevronDown,
  ChevronRight,
  Lightbulb,
  ListChecks,
} from 'lucide-react';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import CodeEditor, { HighlightedCodeBlock } from '../components/CodeEditor';
import { DataTable } from '../components/SqlTableView';

export default function LearnPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, refreshUser } = useAuth();
  const playgroundRef = useRef(null);

  const activeLangSlug = searchParams.get('lang') || 'python';

  const [languages, setLanguages] = useState([]);
  const [selectedLessonIdx, setSelectedLessonIdx] = useState(0);
  const [topicFilter, setTopicFilter] = useState('');
  const [collapsedModules, setCollapsedModules] = useState({});

  const [scratchCode, setScratchCode] = useState('');
  const [pgResult, setPgResult] = useState(null);
  const [pgRunning, setPgRunning] = useState(false);

  const [guestCompleted, setGuestCompleted] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('codecraft_guest_lessons') || '[]');
    } catch {
      return [];
    }
  });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    apiClient
      .getLanguages()
      .then((res) => setLanguages(res.languages || []))
      .catch((err) => setErrorMsg(err.message));
  }, []);

  const currentLanguage = useMemo(() => {
    return languages.find((l) => l.slug === activeLangSlug) || languages[0] || null;
  }, [languages, activeLangSlug]);

  const lessons = currentLanguage?.learningPath || [];
  const currentLesson = lessons[selectedLessonIdx] || lessons[0] || null;

  useEffect(() => {
    setSelectedLessonIdx(0);
    setTopicFilter('');
    setCollapsedModules({});
  }, [activeLangSlug]);

  useEffect(() => {
    if (currentLesson) {
      setScratchCode(currentLesson.examples?.[0]?.code || currentLesson.syntaxCode || '');
      setPgResult(null);
    }
  }, [currentLesson?.id]);

  // Group lessons by chapter/module for W3Schools-style expandable sidebar
  const modulesGrouped = useMemo(() => {
    const q = topicFilter.trim().toLowerCase();
    const groups = [];
    const byName = new Map();
    lessons.forEach((item, idx) => {
      if (q && !item.title.toLowerCase().includes(q) && !item.module.toLowerCase().includes(q)) {
        return;
      }
      if (!byName.has(item.module)) {
        const entry = { module: item.module, items: [] };
        byName.set(item.module, entry);
        groups.push(entry);
      }
      byName.get(item.module).items.push({ ...item, flatIndex: idx });
    });
    return groups;
  }, [lessons, topicFilter]);

  const completedSet = useMemo(() => {
    return new Set([...(user?.completedLessons || []), ...guestCompleted]);
  }, [user, guestCompleted]);

  const completedInLang = lessons.filter((l) => completedSet.has(l.id)).length;
  const progressPct = lessons.length > 0 ? Math.round((completedInLang / lessons.length) * 100) : 0;

  const handleMarkComplete = async () => {
    if (!currentLanguage || !currentLesson) return;
    setSaving(true);
    try {
      await apiClient.completeLesson(currentLanguage.slug, currentLesson.id);
      if (!guestCompleted.includes(currentLesson.id)) {
        const nextGuest = [...guestCompleted, currentLesson.id];
        setGuestCompleted(nextGuest);
        localStorage.setItem('codecraft_guest_lessons', JSON.stringify(nextGuest));
      }
      refreshUser();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRunPlayground = async (codeOverride) => {
    if (!currentLanguage) return;
    setPgRunning(true);
    try {
      const res = await apiClient.runPlayground({
        code: typeof codeOverride === 'string' ? codeOverride : scratchCode,
        language: currentLanguage.slug,
        fallbackOutput: currentLesson?.expectedOutput || '',
      });
      setPgResult(res.result);
    } catch (err) {
      setPgResult({ ok: false, error: err.message, output: '' });
    } finally {
      setPgRunning(false);
    }
  };

  const handleTryExample = (exampleCode) => {
    setScratchCode(exampleCode);
    setPgResult(null);
    playgroundRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    handleRunPlayground(exampleCode);
  };

  const toggleModule = (modName) => {
    setCollapsedModules((prev) => ({ ...prev, [modName]: !prev[modName] }));
  };

  const exampleList =
    currentLesson?.examples && currentLesson.examples.length > 0
      ? currentLesson.examples
      : currentLesson
        ? [{ title: 'Example', code: currentLesson.syntaxCode, output: currentLesson.expectedOutput }]
        : [];

  return (
    <div>
      {/* Top Language Navigation Strip (W3Schools style) */}
      <div className="section-header" style={{ marginBottom: '0.75rem' }}>
        <div>
          <h1 style={{ margin: '0 0 0.2rem' }}>Complete Language Tutorials</h1>
          <p className="muted" style={{ margin: 0 }}>
            Step-by-step topics from absolute basics to advanced mastery with live "Try it Yourself" execution.
          </p>
        </div>
        {currentLanguage && (
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Link to={`/arena?lang=${currentLanguage.slug}`} className="btn btn-sm btn-primary">
              <Terminal size={14} /> Practice {currentLanguage.name}
            </Link>
            <Link to={`/tests?lang=${currentLanguage.slug}`} className="btn btn-sm">
              <ClipboardCheck size={14} /> {currentLanguage.name} Tests
            </Link>
          </div>
        )}
      </div>

      <div className="filter-pills" style={{ marginBottom: '1.15rem' }}>
        {languages.map((lang) => (
          <button
            key={lang.slug}
            type="button"
            className={`pill ${currentLanguage?.slug === lang.slug ? 'active' : ''}`}
            onClick={() => setSearchParams({ lang: lang.slug })}
          >
            {lang.name}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="card badge-danger" style={{ marginBottom: '1rem' }}>
          {errorMsg}
        </div>
      )}

      {currentLanguage && (
        <div className="workbench">
          {/* Left Tutorial Sidebar with Chapters & Sub-Topics */}
          <aside className="card" style={{ padding: '0.9rem', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
              <span style={{ fontWeight: 800, fontSize: '0.88rem', letterSpacing: '0.03em', textTransform: 'uppercase', color: currentLanguage.accentColor }}>
                {currentLanguage.name} Tutorial ({lessons.length})
              </span>
              <span className="badge badge-accent">{progressPct}%</span>
            </div>

            <div
              style={{
                height: '6px',
                borderRadius: '999px',
                background: 'rgba(148,163,184,0.16)',
                overflow: 'hidden',
                marginBottom: '0.65rem',
              }}
            >
              <div
                style={{
                  width: `${progressPct}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #38bdf8, #10b981)',
                  transition: 'width 0.25s ease',
                }}
              />
            </div>

            <input
              className="input"
              style={{ padding: '0.42rem 0.7rem', fontSize: '0.82rem', marginBottom: '0.65rem' }}
              placeholder="Filter topics..."
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
            />

            <div className="problem-sidebar" style={{ display: 'grid', gap: '0.35rem' }}>
              {modulesGrouped.map((group) => {
                const isCollapsed = Boolean(collapsedModules[group.module]) && !topicFilter;
                return (
                  <div key={group.module} style={{ display: 'grid', gap: '0.18rem' }}>
                    <button
                      type="button"
                      onClick={() => toggleModule(group.module)}
                      style={{
                        width: '100%',
                        background: 'rgba(148, 163, 184, 0.08)',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '0.45rem 0.6rem',
                        color: 'var(--text)',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <span>{group.module}</span>
                      {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                    </button>

                    {!isCollapsed &&
                      group.items.map((item) => {
                        const done = completedSet.has(item.id);
                        const isActive = selectedLessonIdx === item.flatIndex;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            className={`problem-list-item ${isActive ? 'active' : ''}`}
                            style={{
                              padding: '0.46rem 0.65rem 0.46rem 0.9rem',
                              background: isActive ? 'rgba(16, 185, 129, 0.16)' : undefined,
                              borderColor: isActive ? 'rgba(16, 185, 129, 0.45)' : undefined,
                            }}
                            onClick={() => setSelectedLessonIdx(item.flatIndex)}
                          >
                            <span style={{ fontSize: '0.82rem', fontWeight: isActive ? 700 : 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: isActive ? '#34d399' : 'var(--text)' }}>
                              {done ? '✓ ' : ''}
                              {item.title}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Right Tutorial Article + Live "Try it Yourself" */}
          {currentLesson ? (
            <div style={{ display: 'grid', gap: '1rem', minWidth: 0 }}>
              <div className="card" style={{ display: 'grid', gap: '1.15rem' }}>
                {/* Header + Previous / Next Buttons */}
                <div>
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                    <span className="badge badge-accent">{currentLesson.module}</span>
                    <span className="badge">{currentLesson.level}</span>
                    <span className="badge">Topic {selectedLessonIdx + 1} of {lessons.length}</span>
                    {completedSet.has(currentLesson.id) && (
                      <span className="badge badge-success">✓ Completed</span>
                    )}
                  </div>
                  <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.7rem', letterSpacing: '-0.02em' }}>
                    {currentLesson.title}
                  </h2>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={selectedLessonIdx === 0}
                      onClick={() => setSelectedLessonIdx((i) => Math.max(0, i - 1))}
                    >
                      <ArrowLeft size={14} /> Previous
                    </button>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        className={`btn btn-sm ${completedSet.has(currentLesson.id) ? 'btn-success' : ''}`}
                        onClick={handleMarkComplete}
                        disabled={saving}
                      >
                        <CheckCircle2 size={14} />{' '}
                        {completedSet.has(currentLesson.id) ? 'Completed' : 'Mark Complete (+15 XP)'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-success"
                        disabled={selectedLessonIdx >= lessons.length - 1}
                        onClick={() => setSelectedLessonIdx((i) => Math.min(lessons.length - 1, i + 1))}
                      >
                        Next <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: 0 }} />

                {/* Concise Concept Explanation */}
                <div style={{ display: 'grid', gap: '0.6rem', fontSize: '0.98rem', color: '#e2e8f0', lineHeight: 1.72 }}>
                  <p style={{ margin: 0, fontWeight: 500 }}>{currentLesson.summary}</p>
                  <p style={{ margin: 0, color: '#cbd5e1' }}>{currentLesson.explanation}</p>
                </div>

                {/* W3Schools-style Yellow Note Callout */}
                {(currentLesson.note || currentLesson.analogy) && (
                  <div
                    style={{
                      padding: '0.9rem 1.05rem',
                      borderRadius: '10px',
                      background: 'rgba(250, 204, 21, 0.1)',
                      borderLeft: '4px solid #facc15',
                      color: '#fef08a',
                      fontSize: '0.92rem',
                      lineHeight: 1.6,
                    }}
                  >
                    <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', marginRight: '0.35rem' }}>
                      <Lightbulb size={15} /> Note:
                    </strong>
                    {currentLesson.note || currentLesson.analogy}
                  </div>
                )}

                {/* Step-by-Step Breakdown */}
                {currentLesson.steps?.length > 0 && (
                  <div style={{ display: 'grid', gap: '0.45rem' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#38bdf8' }}>
                      <ListChecks size={16} /> Step-by-Step
                    </div>
                    {currentLesson.steps.map((st, idx) => (
                      <div
                        key={idx}
                        style={{
                          padding: '0.55rem 0.8rem',
                          borderRadius: '8px',
                          background: 'var(--bg-code)',
                          border: '1px solid var(--border)',
                          fontSize: '0.9rem',
                        }}
                      >
                        {st}
                      </div>
                    ))}
                  </div>
                )}

                {/* Multiple Examples with "Try it Yourself >>" */}
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {exampleList.map((ex, i) => (
                    <div
                      key={i}
                      style={{
                        padding: '1rem 1.1rem',
                        borderRadius: '12px',
                        background: 'rgba(15, 23, 42, 0.78)',
                        border: '1px solid var(--border)',
                        display: 'grid',
                        gap: '0.65rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{ex.title || `Example ${i + 1}`}</h3>
                        <button
                          type="button"
                          className="btn btn-sm btn-success"
                          onClick={() => handleTryExample(ex.code)}
                        >
                          Try it Yourself »
                        </button>
                      </div>
                      <HighlightedCodeBlock code={ex.code} language={currentLanguage.slug} />
                      {ex.output && (
                        <div style={{ fontSize: '0.82rem', fontFamily: 'var(--font-mono)', color: '#94a3b8' }}>
                          <strong style={{ color: '#34d399' }}>Output:</strong>{' '}
                          <span style={{ whiteSpace: 'pre-wrap' }}>{ex.output}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Key Takeaways */}
                {currentLesson.keyTakeaways?.length > 0 && (
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: '0.4rem' }}>Key Points to Remember</div>
                    <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#cbd5e1', display: 'grid', gap: '0.3rem' }}>
                      {currentLesson.keyTakeaways.map((tk, i) => (
                        <li key={i}>{tk}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Live Interactive "Try it Yourself" Playground */}
              <div ref={playgroundRef} className="card" style={{ display: 'grid', gap: '0.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.08rem' }}>
                      Live {currentLanguage.name} Playground — Try it Yourself
                    </h3>
                    <div className="muted" style={{ fontSize: '0.82rem' }}>
                      {['javascript', 'python', 'typescript', 'sql'].includes(currentLanguage.slug)
                        ? 'Executes live on the backend sandbox (SQL comes pre-loaded with employees, users & orders tables).'
                        : `Syntax & delimiter preview for ${currentLanguage.name} (live VM execution supports JS, TS, Python & SQL).`}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-success"
                    onClick={() => handleRunPlayground()}
                    disabled={pgRunning}
                  >
                    <Play size={14} /> {pgRunning ? 'Running...' : 'Run Code »'}
                  </button>
                </div>

                <CodeEditor
                  value={scratchCode}
                  onChange={setScratchCode}
                  language={currentLanguage.slug}
                  onRunShortcut={() => handleRunPlayground()}
                  minHeight={180}
                  ariaLabel="Interactive tutorial playground"
                />

                {pgResult && (
                  <div
                    style={{
                      padding: '0.75rem 0.9rem',
                      borderRadius: '10px',
                      background: 'var(--bg-code)',
                      border: `1px solid ${pgResult.ok ? 'rgba(16,185,129,0.4)' : 'rgba(244,63,94,0.45)'}`,
                    }}
                  >
                    {pgResult.error ? (
                      <pre style={{ margin: 0, fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: '#fda4af', whiteSpace: 'pre-wrap' }}>
                        {pgResult.error}
                      </pre>
                    ) : Array.isArray(pgResult.rows) ? (
                      <DataTable title="SQL Query Output" columns={pgResult.columns} rows={pgResult.rows} />
                    ) : (
                      <pre style={{ margin: 0, fontFamily: 'var(--font-mono)', fontSize: '0.84rem', color: '#34d399', whiteSpace: 'pre-wrap' }}>
                        {pgResult.output}
                      </pre>
                    )}
                  </div>
                )}

                {/* Bottom Previous / Next */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', paddingTop: '0.4rem', borderTop: '1px solid var(--border)' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={selectedLessonIdx === 0}
                    onClick={() => setSelectedLessonIdx((i) => Math.max(0, i - 1))}
                  >
                    <ArrowLeft size={14} /> Previous Topic
                  </button>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <Link to={`/arena?lang=${currentLanguage.slug}`} className="btn btn-sm">
                      Solve {currentLanguage.name} Practice Problems »
                    </Link>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      disabled={selectedLessonIdx >= lessons.length - 1}
                      onClick={() => setSelectedLessonIdx((i) => Math.min(lessons.length - 1, i + 1))}
                    >
                      Next Topic <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card muted">Loading tutorial topics...</div>
          )}
        </div>
      )}
    </div>
  );
}
