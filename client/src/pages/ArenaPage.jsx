import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Play,
  Send,
  RotateCcw,
  Lightbulb,
  CheckCircle2,
  XCircle,
  Clock,
  Terminal,
  FileCode2,
  History,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { SqlCasePreview, SqlResultComparison } from '../components/SqlTableView';
import CodeEditor, { HighlightedCodeBlock } from '../components/CodeEditor';

const LANGUAGE_TRACKS = [
  { slug: 'All', label: 'All Languages' },
  { slug: 'javascript', label: 'JavaScript' },
  { slug: 'python', label: 'Python' },
  { slug: 'typescript', label: 'TypeScript' },
  { slug: 'sql', label: 'SQL' },
  { slug: 'java', label: 'Java' },
  { slug: 'cpp', label: 'C++' },
  { slug: 'go', label: 'Go' },
  { slug: 'rust', label: 'Rust' },
  { slug: 'csharp', label: 'C#' },
  { slug: 'ruby', label: 'Ruby' },
];

export default function ArenaPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, refreshUser } = useAuth();

  const initialLang = searchParams.get('lang') || 'All';
  const [langTrack, setLangTrack] = useState(initialLang);
  const [challenges, setChallenges] = useState([]);
  const [diffFilter, setDiffFilter] = useState('All');
  const [problemQuery, setProblemQuery] = useState('');
  const [selectedSlug, setSelectedSlug] = useState(searchParams.get('challenge') || '');
  const [challenge, setChallenge] = useState(null);
  const [language, setLanguage] = useState(initialLang !== 'All' ? initialLang : 'javascript');
  const [code, setCode] = useState('');
  const [leftTab, setLeftTab] = useState('description');
  const [bottomTab, setBottomTab] = useState('cases');
  const [activeCaseIdx, setActiveCaseIdx] = useState(0);
  const [customMode, setCustomMode] = useState(false);
  const [customInputText, setCustomInputText] = useState('[[2, 7, 11, 15], 9]');
  const [customExpectedText, setCustomExpectedText] = useState('[0, 1]');

  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const gutterRef = useRef(null);

  useEffect(() => {
    apiClient
      .getChallenges({ language: langTrack })
      .then((res) => {
        const list = res.challenges || [];
        setChallenges(list);
        if (list.length > 0) {
          const keepCurrent = list.some((c) => c.slug === selectedSlug);
          if (!keepCurrent) {
            setSelectedSlug(list[0].slug);
          }
        }
      })
      .catch((err) => setErrorMsg(err.message));
  }, [langTrack]);

  useEffect(() => {
    if (!selectedSlug) return;
    setErrorMsg('');
    Promise.all([
      apiClient.getChallenge(selectedSlug),
      apiClient.getChallengeSubmissions(selectedSlug).catch(() => ({ submissions: [] })),
    ])
      .then(([chRes, subRes]) => {
        const ch = chRes.challenge;
        setChallenge(ch);
        setSubmissions(subRes.submissions || []);
        setResult(null);
        setActiveCaseIdx(0);
        setCustomMode(false);
        if (ch.testCases?.[0]) {
          setCustomInputText(JSON.stringify(ch.testCases[0].input));
          setCustomExpectedText(JSON.stringify(ch.testCases[0].expectedOutput));
        }
        const preferred =
          langTrack !== 'All' && ch.supportedLanguages.includes(langTrack)
            ? langTrack
            : ch.supportedLanguages.includes(language)
              ? language
              : ch.supportedLanguages[0];
        setLanguage(preferred);
        setCode(ch.starterCode?.[preferred] || '');
      })
      .catch((err) => setErrorMsg(err.message));
  }, [selectedSlug]);

  const handleSelectTrack = (slug) => {
    setLangTrack(slug);
    if (slug !== 'All') {
      setLanguage(slug);
      setSearchParams({ lang: slug });
    } else {
      setSearchParams({});
    }
  };

  const filteredChallenges = useMemo(() => {
    const q = problemQuery.trim().toLowerCase();
    return challenges.filter((c) => {
      const diffOk = diffFilter === 'All' || c.difficulty === diffFilter;
      const qOk = !q || c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
      return diffOk && qOk;
    });
  }, [challenges, diffFilter, problemQuery]);

  const lineNumbers = useMemo(() => {
    const count = Math.max(12, code.split('\n').length);
    return Array.from({ length: count }, (_, i) => i + 1);
  }, [code]);

  const handleLanguageChange = (nextLang) => {
    setLanguage(nextLang);
    if (challenge) {
      setCode(challenge.starterCode?.[nextLang] || '');
    }
    setResult(null);
  };

  const handleReset = () => {
    if (challenge) {
      setCode(challenge.starterCode?.[language] || '');
      setResult(null);
    }
  };

  const handleLoadSolution = () => {
    if (challenge?.solutionCode?.[language]) {
      setCode(challenge.solutionCode[language]);
      setLeftTab('description');
    }
  };

  const execute = async (isSubmit) => {
    if (!challenge) return;
    setRunning(true);
    setErrorMsg('');
    try {
      let customCases;
      if (!isSubmit && customMode) {
        const parsedInput = JSON.parse(customInputText);
        const parsedExpected = JSON.parse(customExpectedText);
        customCases = [
          {
            id: 'custom-1',
            description: 'Custom Test Case',
            input: Array.isArray(parsedInput) ? parsedInput : [parsedInput],
            expectedOutput: parsedExpected,
          },
        ];
      }

      const res = await apiClient.runChallenge(challenge.slug, {
        code,
        language,
        saveSubmission: isSubmit,
        customCases,
      });
      setResult(res.result);
      setBottomTab('results');
      if (isSubmit) {
        const subRes = await apiClient.getChallengeSubmissions(challenge.slug).catch(() => null);
        if (subRes) setSubmissions(subRes.submissions || []);
        refreshUser();
      }
    } catch (err) {
      setBottomTab('results');
      setResult({
        status: 'Error',
        error: err.message,
        passedTests: 0,
        totalTests: challenge.testCases.length,
        testResults: [],
        logs: [],
      });
    } finally {
      setRunning(false);
    }
  };

  const handleEditorKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      execute(false);
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart, selectionEnd } = e.target;
      const updated = code.substring(0, selectionStart) + '  ' + code.substring(selectionEnd);
      setCode(updated);
      requestAnimationFrame(() => {
        e.target.selectionStart = e.target.selectionEnd = selectionStart + 2;
      });
    }
  };

  const solvedSet = new Set(user?.solvedChallenges || []);

  return (
    <div>
      <div className="section-header" style={{ marginBottom: '0.85rem' }}>
        <div>
          <h1 style={{ margin: '0 0 0.2rem' }}>NexCode Practice Arena</h1>
          <p className="muted" style={{ margin: 0, fontSize: '0.92rem' }}>
            Pick a programming language track (including live SQL!) and solve dedicated practice problems.
          </p>
        </div>
        <div className="filter-pills">
          {['All', 'Easy', 'Medium', 'Hard'].map((d) => (
            <button
              key={d}
              type="button"
              className={`pill ${diffFilter === d ? 'active' : ''}`}
              onClick={() => setDiffFilter(d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Language Track Selector */}
      <div className="filter-pills" style={{ marginBottom: '1.15rem' }}>
        {LANGUAGE_TRACKS.map((track) => (
          <button
            key={track.slug}
            type="button"
            className={`pill ${langTrack === track.slug ? 'active' : ''}`}
            onClick={() => handleSelectTrack(track.slug)}
          >
            {track.label}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="card badge-danger" style={{ marginBottom: '1rem' }}>
          API Error: {errorMsg}
        </div>
      )}

      <div className="workbench">
        {/* Problem List Sidebar */}
        <aside className="card" style={{ padding: '0.9rem', overflow: 'hidden' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.55rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {langTrack === 'All' ? 'All Problems' : `${langTrack.toUpperCase()} Problems`} ({filteredChallenges.length})
          </div>
          <input
            className="input"
            style={{ padding: '0.45rem 0.7rem', fontSize: '0.82rem', marginBottom: '0.65rem' }}
            placeholder="Search problems..."
            value={problemQuery}
            onChange={(e) => setProblemQuery(e.target.value)}
          />
          <div className="problem-sidebar" style={{ display: 'grid', gap: '0.3rem' }}>
            {filteredChallenges.map((ch) => {
              const isSolved = solvedSet.has(ch.slug);
              return (
                <button
                  key={ch.slug}
                  type="button"
                  className={`problem-list-item ${selectedSlug === ch.slug ? 'active' : ''}`}
                  onClick={() => setSelectedSlug(ch.slug)}
                >
                  <div style={{ minWidth: 0, flex: 1, overflow: 'hidden' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {isSolved ? '✓ ' : ''}
                      {ch.title}
                    </div>
                    <div className="muted" style={{ fontSize: '0.73rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {ch.category} · +{ch.points} XP
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      ch.difficulty === 'Easy'
                        ? 'badge-success'
                        : ch.difficulty === 'Medium'
                          ? 'badge-warning'
                          : 'badge-danger'
                    }`}
                    style={{ flexShrink: 0 }}
                  >
                    {ch.difficulty}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Split IDE */}
        {challenge && (
          <div className="workbench-main">
            {/* Left Problem Tabs */}
            <div className="card">
              <div className="tabs-bar">
                <button
                  type="button"
                  className={`tab-btn ${leftTab === 'description' ? 'active' : ''}`}
                  onClick={() => setLeftTab('description')}
                >
                  <BookOpen size={14} /> Description
                </button>
                <button
                  type="button"
                  className={`tab-btn ${leftTab === 'hints' ? 'active' : ''}`}
                  onClick={() => setLeftTab('hints')}
                >
                  <Lightbulb size={14} /> Hints
                </button>
                <button
                  type="button"
                  className={`tab-btn ${leftTab === 'editorial' ? 'active' : ''}`}
                  onClick={() => setLeftTab('editorial')}
                >
                  <Sparkles size={14} /> Solution
                </button>
                <button
                  type="button"
                  className={`tab-btn ${leftTab === 'submissions' ? 'active' : ''}`}
                  onClick={() => setLeftTab('submissions')}
                >
                  <History size={14} /> Submissions ({submissions.length})
                </button>
              </div>

              {leftTab === 'description' && (
                <div style={{ display: 'grid', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                      <span
                        className={`badge ${
                          challenge.difficulty === 'Easy'
                            ? 'badge-success'
                            : challenge.difficulty === 'Medium'
                              ? 'badge-warning'
                              : 'badge-danger'
                        }`}
                      >
                        {challenge.difficulty}
                      </span>
                      <span className="badge badge-accent">+{challenge.points} XP</span>
                      <span className="badge">{challenge.category}</span>
                    </div>
                    <h2 style={{ margin: '0 0 0.5rem' }}>{challenge.title}</h2>
                    <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.94rem' }}>{challenge.description}</p>
                  </div>

                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem', marginBottom: '0.45rem' }}>
                      {language === 'sql' ? 'Input Tables & Expected Output' : 'Examples'}
                    </div>
                    {language === 'sql' && challenge.testCases[0] ? (
                      <SqlCasePreview
                        setupSql={challenge.testCases[0].input?.[0]}
                        expectedOutput={challenge.testCases[0].expectedOutput}
                      />
                    ) : (
                      <div style={{ display: 'grid', gap: '0.55rem' }}>
                        {challenge.testCases.slice(0, 2).map((tc, i) => (
                          <div
                            key={tc.id}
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
                            <div className="muted" style={{ marginBottom: '0.2rem' }}>
                              Example {i + 1}: {tc.description}
                            </div>
                            <div>
                              <strong>Input:</strong> {JSON.stringify(tc.input)}
                            </div>
                            <div>
                              <strong>Expected Output:</strong> {JSON.stringify(tc.expectedOutput)}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem', marginBottom: '0.4rem' }}>Constraints</div>
                    <ul style={{ margin: 0, paddingLeft: '1.2rem', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                      {challenge.constraints.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {(challenge.tags || []).map((t) => (
                      <span key={t} className="badge">#{t}</span>
                    ))}
                  </div>
                </div>
              )}

              {leftTab === 'hints' && (
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  <h3 style={{ margin: 0 }}>Algorithmic Hints</h3>
                  {challenge.hints.map((h, i) => (
                    <div
                      key={i}
                      style={{
                        padding: '0.75rem 0.9rem',
                        borderRadius: '10px',
                        background: 'rgba(245, 158, 11, 0.08)',
                        border: '1px solid rgba(245, 158, 11, 0.25)',
                        color: '#fde68a',
                        fontSize: '0.9rem',
                      }}
                    >
                      <strong>Hint {i + 1}:</strong> {h}
                    </div>
                  ))}
                </div>
              )}

              {leftTab === 'editorial' && (
                <div style={{ display: 'grid', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <h3 style={{ margin: 0 }}>Reference Solution ({language.toUpperCase()})</h3>
                    {challenge.solutionCode?.[language] && (
                      <button type="button" className="btn btn-sm btn-primary" onClick={handleLoadSolution}>
                        Load into Editor
                      </button>
                    )}
                  </div>
                  <HighlightedCodeBlock
                    code={challenge.solutionCode?.[language] || '// No reference solution available for this language.'}
                    language={language}
                  />
                </div>
              )}

              {leftTab === 'submissions' && (
                <div style={{ display: 'grid', gap: '0.6rem' }}>
                  <h3 style={{ margin: 0 }}>Recent Submissions</h3>
                  {submissions.length === 0 ? (
                    <p className="muted" style={{ margin: 0 }}>
                      No submissions yet for this problem. Click <strong>Submit</strong> to record your run!
                    </p>
                  ) : (
                    submissions.map((sub) => (
                      <div
                        key={sub._id}
                        style={{
                          padding: '0.65rem 0.85rem',
                          borderRadius: '10px',
                          background: 'var(--bg-code)',
                          border: '1px solid var(--border)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '0.84rem',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 600 }}>
                            {sub.username} · {sub.language.toUpperCase()}
                          </div>
                          <div className="muted" style={{ fontSize: '0.78rem' }}>
                            {sub.passedTests}/{sub.totalTests} passed · {sub.executionTimeMs} ms
                          </div>
                        </div>
                        <span className={`badge ${sub.status === 'Passed' ? 'badge-success' : 'badge-danger'}`}>
                          {sub.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Right Editor & Output Workbench */}
            <div style={{ display: 'grid', gap: '1rem' }}>
              <div className="card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.65rem',
                    flexWrap: 'wrap',
                    marginBottom: '0.8rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                    <FileCode2 size={17} color="#38bdf8" />
                    <select
                      className="select"
                      style={{ width: 'auto', minWidth: '145px', padding: '0.42rem 0.7rem' }}
                      value={language}
                      onChange={(e) => handleLanguageChange(e.target.value)}
                    >
                      {challenge.supportedLanguages.map((lang) => (
                        <option key={lang} value={lang}>
                          {lang.toUpperCase()}
                        </option>
                      ))}
                    </select>
                    <span className={`badge ${['javascript', 'typescript', 'python', 'sql'].includes(language) ? 'badge-success' : ''}`}>
                      {language === 'javascript'
                        ? 'Live Node VM'
                        : language === 'python'
                          ? 'Live Python 3'
                          : language === 'typescript'
                            ? 'Live TypeScript'
                            : language === 'sql'
                              ? 'Live SQLite Engine'
                              : 'Static Verifier'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-sm" onClick={handleReset} title="Reset to starter stub">
                      <RotateCcw size={14} /> Reset
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => execute(false)}
                      disabled={running}
                      title="Ctrl+Enter"
                    >
                      <Play size={14} color="#38bdf8" /> {running ? 'Running...' : 'Run Tests'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-success"
                      onClick={() => execute(true)}
                      disabled={running}
                    >
                      <Send size={14} /> Submit
                    </button>
                  </div>
                </div>

                <CodeEditor
                  value={code}
                  onChange={setCode}
                  language={language}
                  onRunShortcut={() => execute(false)}
                  minHeight={360}
                  ariaLabel="Arena code editor"
                />
                <div className="muted" style={{ fontSize: '0.76rem', marginTop: '0.45rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <span>Tip: Press Ctrl+Enter to run tests · Tab inserts 2 spaces</span>
                  <span>{language === 'sql' ? 'SQLite 3 in-memory engine' : `Target symbol: ${challenge.functionName}`}</span>
                </div>
              </div>

              {/* Bottom Console & Test Cases Card */}
              <div className="card">
                <div className="tabs-bar">
                  <button
                    type="button"
                    className={`tab-btn ${bottomTab === 'cases' ? 'active' : ''}`}
                    onClick={() => setBottomTab('cases')}
                  >
                    Test Cases
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${bottomTab === 'results' ? 'active' : ''}`}
                    onClick={() => setBottomTab('results')}
                  >
                    Test Results {result ? `(${result.passedTests}/${result.totalTests})` : ''}
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${bottomTab === 'console' ? 'active' : ''}`}
                    onClick={() => setBottomTab('console')}
                  >
                    <Terminal size={14} /> Console ({result?.logs?.length || 0})
                  </button>
                </div>

                {bottomTab === 'cases' && (
                  <div style={{ display: 'grid', gap: '0.75rem' }}>
                    <div className="filter-pills">
                      {challenge.testCases.map((tc, idx) => (
                        <button
                          key={tc.id}
                          type="button"
                          className={`pill ${!customMode && activeCaseIdx === idx ? 'active' : ''}`}
                          onClick={() => {
                            setCustomMode(false);
                            setActiveCaseIdx(idx);
                          }}
                        >
                          Case {idx + 1}
                        </button>
                      ))}
                      <button
                        type="button"
                        className={`pill ${customMode ? 'active' : ''}`}
                        onClick={() => setCustomMode(true)}
                      >
                        + Custom Input
                      </button>
                    </div>

                    {!customMode && challenge.testCases[activeCaseIdx] && (
                      language === 'sql' ? (
                        <SqlCasePreview
                          setupSql={challenge.testCases[activeCaseIdx].input?.[0]}
                          expectedOutput={challenge.testCases[activeCaseIdx].expectedOutput}
                        />
                      ) : (
                        <div className="code-block" style={{ fontSize: '0.8rem', whiteSpace: 'pre-wrap' }}>
                          {`// ${challenge.testCases[activeCaseIdx].description}\nInput:    ${JSON.stringify(
                            challenge.testCases[activeCaseIdx].input
                          )}\nExpected: ${JSON.stringify(challenge.testCases[activeCaseIdx].expectedOutput)}`}
                        </div>
                      )
                    )}

                    {customMode && (
                      <div style={{ display: 'grid', gap: '0.6rem' }}>
                        <div>
                          <label className="muted" style={{ fontSize: '0.8rem' }}>
                            Custom Input (JSON array)
                          </label>
                          <input
                            className="input"
                            style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}
                            value={customInputText}
                            onChange={(e) => setCustomInputText(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="muted" style={{ fontSize: '0.8rem' }}>
                            Expected Output (JSON)
                          </label>
                          <input
                            className="input"
                            style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}
                            value={customExpectedText}
                            onChange={(e) => setCustomExpectedText(e.target.value)}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {bottomTab === 'results' && (
                  <div>
                    {!result ? (
                      <p className="muted" style={{ margin: 0 }}>
                        Click <strong>Run Tests</strong> or <strong>Submit</strong> to execute your code against the suite.
                      </p>
                    ) : (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.8rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                            {result.status === 'Passed' ? (
                              <CheckCircle2 size={20} color="#10b981" />
                            ) : (
                              <XCircle size={20} color="#f43f5e" />
                            )}
                            <strong style={{ fontSize: '1.02rem', color: result.status === 'Passed' ? '#34d399' : '#fb7185' }}>
                              {result.status === 'Passed' ? 'Accepted' : result.status}: {result.passedTests}/{result.totalTests} Tests Passed
                            </strong>
                          </div>
                          <span className="badge">
                            <Clock size={13} /> {result.executionTimeMs || 1} ms
                          </span>
                        </div>

                        {result.note && (
                          <p className="muted" style={{ fontSize: '0.84rem', margin: '0 0 0.7rem' }}>
                            {result.note}
                          </p>
                        )}

                        {result.error && (
                          <pre className="code-block code-block-bad" style={{ marginBottom: '0.75rem', color: '#fda4af' }}>
                            {result.error}
                          </pre>
                        )}

                        <div style={{ display: 'grid', gap: '0.5rem' }}>
                          {(result.testResults || []).map((tr) => (
                            <div
                              key={tr.id}
                              style={{
                                padding: '0.6rem 0.85rem',
                                borderRadius: '10px',
                                background: 'var(--bg-code)',
                                border: `1px solid ${tr.passed ? 'rgba(16,185,129,0.35)' : 'rgba(244,63,94,0.4)'}`,
                                fontSize: '0.82rem',
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                                <strong>{tr.description}</strong>
                                <span style={{ color: tr.passed ? '#34d399' : '#fb7185', fontWeight: 700 }}>
                                  {tr.passed ? 'PASS' : 'FAIL'}
                                </span>
                              </div>
                              {language === 'sql' ? (
                                tr.error ? (
                                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.77rem', color: '#fda4af' }}>
                                    SQL Error: {tr.error}
                                  </div>
                                ) : (
                                  <SqlResultComparison
                                    expectedOutput={tr.expectedOutput}
                                    actualOutput={tr.actualOutput}
                                    actualColumns={tr.actualColumns}
                                  />
                                )
                              ) : (
                                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.77rem', color: 'var(--text-muted)' }}>
                                  Expected: {JSON.stringify(tr.expectedOutput)} · Actual: {JSON.stringify(tr.actualOutput)}
                                  {tr.error ? ` · Error: ${tr.error}` : ''}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {bottomTab === 'console' && (
                  <div>
                    {!result || !(result.logs || []).length ? (
                      <p className="muted" style={{ margin: 0 }}>
                        No console stdout captured yet. Run tests to view execution logs.
                      </p>
                    ) : (
                      <pre className="code-block">{result.logs.join('\n')}</pre>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
