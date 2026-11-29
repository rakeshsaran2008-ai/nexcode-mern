import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ClipboardCheck,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Play,
  Terminal,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { SqlCasePreview, SqlResultComparison } from '../components/SqlTableView';
import CodeEditor, { HighlightedCodeBlock } from '../components/CodeEditor';

const LANG_OPTIONS = [
  { slug: 'All', name: 'All 10 Languages' },
  { slug: 'javascript', name: 'JavaScript' },
  { slug: 'python', name: 'Python' },
  { slug: 'typescript', name: 'TypeScript' },
  { slug: 'sql', name: 'SQL' },
  { slug: 'java', name: 'Java' },
  { slug: 'cpp', name: 'C++' },
  { slug: 'go', name: 'Go' },
  { slug: 'rust', name: 'Rust' },
  { slug: 'csharp', name: 'C#' },
  { slug: 'ruby', name: 'Ruby' },
];

export default function TestsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { refreshUser } = useAuth();

  const langFilter = searchParams.get('lang') || 'All';
  const testSlug = searchParams.get('test') || '';

  const [quizzes, setQuizzes] = useState([]);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);
  const [solutions, setSolutions] = useState([]);
  const [taskResults, setTaskResults] = useState({});
  const [runningIdx, setRunningIdx] = useState(null);

  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submission, setSubmission] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Load test catalog for directory
  useEffect(() => {
    setErrorMsg('');
    apiClient
      .getQuizzes({ language: langFilter })
      .then((res) => setQuizzes(res.quizzes || []))
      .catch((err) => setErrorMsg(err.message));
  }, [langFilter]);

  // Directly open a test when ?test=<slug> is present
  useEffect(() => {
    if (!testSlug) {
      setActiveQuiz(null);
      return;
    }
    setErrorMsg('');
    apiClient
      .getQuiz(testSlug)
      .then((res) => {
        const quiz = res.quiz;
        setActiveQuiz(quiz);
        setActiveTaskIdx(0);
        setSolutions((quiz.tasks || []).map((t) => t.starterCode || ''));
        setTaskResults({});
        setSecondsLeft(quiz.timeLimitSeconds || 900);
        setSubmission(null);
      })
      .catch((err) => setErrorMsg(err.message));
  }, [testSlug]);

  useEffect(() => {
    if (!activeQuiz || submission || secondsLeft <= 0) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeQuiz, submission, secondsLeft]);

  const openTest = (slug) => {
    const next = new URLSearchParams(searchParams);
    next.set('test', slug);
    setSearchParams(next);
  };

  const closeTest = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('test');
    setSearchParams(next);
    setActiveQuiz(null);
  };

  const handleCodeChange = (val) => {
    setSolutions((prev) => prev.map((c, i) => (i === activeTaskIdx ? val : c)));
  };

  const handleRunTask = async (idx) => {
    if (!activeQuiz) return;
    setRunningIdx(idx);
    try {
      const res = await apiClient.runQuizTask(activeQuiz.slug, idx, solutions[idx] || '');
      setTaskResults((prev) => ({ ...prev, [idx]: res.result }));
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setRunningIdx(null);
    }
  };

  const handleSubmitAll = async () => {
    if (!activeQuiz) return;
    setSubmitting(true);
    try {
      const res = await apiClient.submitQuiz(activeQuiz.slug, solutions);
      setSubmission(res);
      const resultMap = {};
      (res.review || []).forEach((r, idx) => {
        resultMap[idx] = r.result;
      });
      setTaskResults(resultMap);
      refreshUser();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Group quizzes by language for clean directory cards
  const groupedByLang = quizzes.reduce((acc, q) => {
    if (!acc[q.languageSlug]) acc[q.languageSlug] = [];
    acc[q.languageSlug].push(q);
    return acc;
  }, {});

  // View 1: Active Assessment (Opened directly when user clicks e.g. SQL Basic or Java Intermediate)
  if (activeQuiz) {
    const tasks = activeQuiz.tasks || [];
    const currentTask = tasks[activeTaskIdx];
    const currentResult = taskResults[activeTaskIdx];
    const reviewItem = submission?.review?.[activeTaskIdx];

    return (
      <div style={{ display: 'grid', gap: '1.15rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <button type="button" className="btn btn-sm" onClick={closeTest}>
            <ArrowLeft size={15} /> Back to All Skill Tests
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <span className={`badge ${secondsLeft < 60 ? 'badge-danger' : 'badge-warning'}`} style={{ fontSize: '0.9rem', padding: '0.4rem 0.8rem' }}>
              <Clock size={14} /> {formatTime(secondsLeft)}
            </span>
            {submission ? (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setSolutions(tasks.map((t) => t.starterCode || ''));
                  setTaskResults({});
                  setSubmission(null);
                  setSecondsLeft(activeQuiz.timeLimitSeconds || 900);
                }}
              >
                <RotateCcw size={14} /> Retake Assessment
              </button>
            ) : (
              <button type="button" className="btn btn-sm btn-primary" onClick={handleSubmitAll} disabled={submitting}>
                <ClipboardCheck size={15} /> {submitting ? 'Grading 5 Questions...' : 'Submit All 5 Questions'}
              </button>
            )}
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
            <span className="badge badge-accent">{activeQuiz.languageSlug.toUpperCase()}</span>
            <span className={`badge ${activeQuiz.difficulty === 'Basic' ? 'badge-success' : activeQuiz.difficulty === 'Intermediate' ? 'badge-warning' : 'badge-danger'}`}>
              {activeQuiz.difficulty}
            </span>
            <span className="badge">{tasks.length} Practical Coding Questions</span>
          </div>
          <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.55rem' }}>{activeQuiz.title}</h1>
          <p className="muted" style={{ margin: 0 }}>{activeQuiz.description}</p>
        </div>

        {submission && (
          <div
            className="card"
            style={{
              borderColor: submission.percentage >= 60 ? 'rgba(16, 185, 129, 0.5)' : 'rgba(245, 158, 11, 0.5)',
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.09), rgba(56, 189, 248, 0.08))',
            }}
          >
            <h2 style={{ margin: '0 0 0.3rem' }}>
              Final Score: {submission.score}/{submission.totalQuestions} Questions Passed ({submission.percentage}%) · +{submission.xpEarned} XP
            </h2>
            <p className="muted" style={{ margin: 0 }}>
              Click Question 1–5 below to inspect per-question test outputs and reference solutions.
            </p>
          </div>
        )}

        {/* Question 1..5 Switcher */}
        <div className="filter-pills">
          {tasks.map((t, idx) => {
            const res = taskResults[idx];
            const passed = res?.status === 'Passed';
            const failed = res && res.status !== 'Passed';
            return (
              <button
                key={t.id}
                type="button"
                className={`pill ${activeTaskIdx === idx ? 'active' : ''}`}
                onClick={() => setActiveTaskIdx(idx)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  borderColor: passed ? 'rgba(16,185,129,0.55)' : failed ? 'rgba(244,63,94,0.55)' : undefined,
                }}
              >
                {passed && <CheckCircle2 size={14} color="#10b981" />}
                {failed && <XCircle size={14} color="#f43f5e" />}
                Q{idx + 1}: {t.title}
              </button>
            );
          })}
        </div>

        {currentTask && (
          <div className="workbench-main">
            <div className="card" style={{ display: 'grid', gap: '0.9rem' }}>
              <div>
                <span className="badge badge-accent" style={{ marginBottom: '0.5rem' }}>
                  Question {activeTaskIdx + 1} of {tasks.length}
                </span>
                <h2 style={{ margin: '0 0 0.45rem' }}>{currentTask.title}</h2>
                <p style={{ margin: 0, color: '#cbd5e1' }}>{currentTask.prompt}</p>
              </div>

              <div>
                <div style={{ fontWeight: 700, fontSize: '0.86rem', marginBottom: '0.45rem' }}>
                  {activeQuiz.languageSlug === 'sql' ? 'Input Tables & Expected Output' : 'Sample Test Cases'}
                </div>
                {activeQuiz.languageSlug === 'sql' && currentTask.testCases?.[0] ? (
                  <SqlCasePreview
                    setupSql={currentTask.testCases[0].input?.[0]}
                    expectedOutput={currentTask.testCases[0].expectedOutput}
                  />
                ) : (
                  <div style={{ display: 'grid', gap: '0.55rem' }}>
                    {(currentTask.testCases || []).map((tc, i) => (
                      <div
                        key={tc.id || i}
                        style={{
                          background: 'var(--bg-code)',
                          border: '1px solid var(--border)',
                          borderRadius: '10px',
                          padding: '0.65rem 0.85rem',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.78rem',
                          overflowX: 'auto',
                        }}
                      >
                        <div className="muted" style={{ marginBottom: '0.2rem' }}>{tc.description}</div>
                        <div>
                          <strong>Input:</strong> {JSON.stringify(tc.input)}
                        </div>
                        <div>
                          <strong>Expected:</strong> {JSON.stringify(tc.expectedOutput)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {reviewItem?.solutionCode && (
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#34d399', marginBottom: '0.35rem' }}>
                    Reference Solution:
                  </div>
                  <HighlightedCodeBlock
                    code={reviewItem.solutionCode}
                    language={activeQuiz.languageSlug}
                    className="code-block-good"
                  />
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gap: '1rem' }}>
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span className="badge badge-accent">{activeQuiz.languageSlug.toUpperCase()} Editor</span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {!submission && (
                      <button
                        type="button"
                        className="btn btn-sm btn-success"
                        onClick={() => handleRunTask(activeTaskIdx)}
                        disabled={runningIdx === activeTaskIdx}
                      >
                        <Play size={14} /> {runningIdx === activeTaskIdx ? 'Running...' : 'Run Question Tests'}
                      </button>
                    )}
                    {activeTaskIdx < tasks.length - 1 && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => setActiveTaskIdx((i) => i + 1)}
                      >
                        Next Question <ArrowRight size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <CodeEditor
                  value={solutions[activeTaskIdx] || ''}
                  onChange={handleCodeChange}
                  language={activeQuiz.languageSlug}
                  onRunShortcut={() => handleRunTask(activeTaskIdx)}
                  disabled={Boolean(submission)}
                  minHeight={280}
                  ariaLabel="Skill test code editor"
                />
              </div>

              {currentResult && (
                <div className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: currentResult.status === 'Passed' ? '#34d399' : '#fb7185', marginBottom: '0.6rem' }}>
                    <Terminal size={17} /> {currentResult.status}: {currentResult.passedTests}/{currentResult.totalTests} Test Cases Passed
                  </div>
                  {currentResult.error && (
                    <pre className="code-block code-block-bad" style={{ color: '#fda4af', marginBottom: '0.6rem' }}>
                      {currentResult.error}
                    </pre>
                  )}
                  <div style={{ display: 'grid', gap: '0.55rem' }}>
                    {(currentResult.testResults || []).map((tr) => (
                      <div
                        key={tr.id}
                        style={{
                          padding: '0.55rem 0.75rem',
                          borderRadius: '8px',
                          background: 'var(--bg-code)',
                          border: `1px solid ${tr.passed ? 'rgba(16,185,129,0.35)' : 'rgba(244,63,94,0.4)'}`,
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.78rem',
                        }}
                      >
                        <div style={{ marginBottom: '0.25rem' }}>
                          [{tr.passed ? 'PASS' : 'FAIL'}] {tr.description}
                        </div>
                        {activeQuiz.languageSlug === 'sql' ? (
                          tr.error ? (
                            <div style={{ color: '#fda4af' }}>SQL Error: {tr.error}</div>
                          ) : (
                            <SqlResultComparison
                              expectedOutput={tr.expectedOutput}
                              actualOutput={tr.actualOutput}
                              actualColumns={tr.actualColumns}
                            />
                          )
                        ) : (
                          <div style={{ color: 'var(--text-muted)' }}>
                            Expected: {JSON.stringify(tr.expectedOutput)} | Actual: {JSON.stringify(tr.actualOutput)}
                            {tr.error ? ` | Error: ${tr.error}` : ''}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // View 2: Skill Tests Directory (Click SQL Basic, Java Intermediate, etc. to open 5 questions directly)
  return (
    <div>
      <div className="section-header">
        <div>
          <h1 style={{ margin: '0 0 0.25rem' }}>Coding & SQL Skill Tests</h1>
          <p className="muted" style={{ margin: 0 }}>
            No MCQs — choose any language and click <strong>Basic</strong>, <strong>Intermediate</strong>, or{' '}
            <strong>Advanced</strong> to open 5 live coding/SQL questions directly.
          </p>
        </div>

        <select
          className="select"
          style={{ width: 'auto', minWidth: '190px' }}
          value={langFilter}
          onChange={(e) => {
            const val = e.target.value;
            setSearchParams(val === 'All' ? {} : { lang: val });
          }}
        >
          {LANG_OPTIONS.map((l) => (
            <option key={l.slug} value={l.slug}>
              {l.name}
            </option>
          ))}
        </select>
      </div>

      {errorMsg && (
        <div className="card badge-danger" style={{ marginBottom: '1rem' }}>
          {errorMsg}
        </div>
      )}

      <div style={{ display: 'grid', gap: '1.25rem' }}>
        {Object.entries(groupedByLang).map(([langSlug, list]) => {
          const langLabel = LANG_OPTIONS.find((l) => l.slug === langSlug)?.name || langSlug.toUpperCase();
          return (
            <div key={langSlug} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{langLabel} Skill Assessments</h2>
                <span className="badge badge-accent">3 Levels · 5 Coding/SQL Questions Each</span>
              </div>

              <div className="grid grid-3">
                {list.map((q) => {
                  const lvlBadge =
                    q.difficulty === 'Basic'
                      ? 'badge-success'
                      : q.difficulty === 'Intermediate'
                        ? 'badge-warning'
                        : 'badge-danger';
                  return (
                    <button
                      key={q.slug}
                      type="button"
                      onClick={() => openTest(q.slug)}
                      className="card card-interactive"
                      style={{
                        textAlign: 'left',
                        cursor: 'pointer',
                        background: 'var(--bg-code)',
                        color: 'var(--text)',
                        display: 'grid',
                        gap: '0.55rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className={`badge ${lvlBadge}`}>{q.difficulty}</span>
                        <span className="badge">{Math.round(q.timeLimitSeconds / 60)} min</span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '1.04rem', color: 'var(--text)' }}>{q.title}</div>
                      <div className="muted" style={{ fontSize: '0.84rem' }}>
                        {(q.tasks || []).length} practical questions · No MCQs
                      </div>
                      <div style={{ color: '#38bdf8', fontSize: '0.86rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        Open Test <ArrowRight size={14} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
