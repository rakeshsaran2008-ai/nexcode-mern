import React, { useEffect, useState } from 'react';
import { Trophy, Activity, CheckCircle2, Flame } from 'lucide-react';
import { apiClient } from '../api/client';

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [activity, setActivity] = useState({ submissions: [], quizAttempts: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiClient.getLeaderboard(), apiClient.getActivity(false)])
      .then(([lbRes, actRes]) => {
        setLeaderboard(lbRes.leaderboard || []);
        setActivity({
          submissions: actRes.submissions || [],
          quizAttempts: actRes.quizAttempts || [],
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="card muted">Loading leaderboard and recent activity...</div>;

  return (
    <div style={{ display: 'grid', gap: '1.75rem' }}>
      <div>
        <h1 style={{ margin: '0 0 0.25rem' }}>Developer Leaderboard & Activity</h1>
        <p className="muted" style={{ margin: 0 }}>
          Live XP rankings, solved coding challenges, and recent skill test submissions.
        </p>
      </div>

      <div className="card">
        <h2 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Trophy size={20} color="#fbbf24" /> Top Engineers
        </h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                <th style={{ padding: '0.65rem' }}>Rank</th>
                <th style={{ padding: '0.65rem' }}>Developer</th>
                <th style={{ padding: '0.65rem' }}>Primary Language</th>
                <th style={{ padding: '0.65rem' }}>Solved</th>
                <th style={{ padding: '0.65rem' }}>Tests</th>
                <th style={{ padding: '0.65rem' }}>Streak</th>
                <th style={{ padding: '0.65rem' }}>XP</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((row) => (
                <tr key={row.id} style={{ borderBottom: '1px solid rgba(148,163,184,0.08)' }}>
                  <td style={{ padding: '0.75rem 0.65rem', fontWeight: 700 }}>#{row.rank}</td>
                  <td style={{ padding: '0.75rem 0.65rem', fontWeight: 600 }}>{row.username}</td>
                  <td style={{ padding: '0.75rem 0.65rem' }}>
                    <span className="badge">{row.preferredLanguage.toUpperCase()}</span>
                  </td>
                  <td style={{ padding: '0.75rem 0.65rem' }}>{row.solvedCount}</td>
                  <td style={{ padding: '0.75rem 0.65rem' }}>{row.quizzesCount}</td>
                  <td style={{ padding: '0.75rem 0.65rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: '#fb923c' }}>
                      <Flame size={14} /> {row.streak}d
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem 0.65rem', fontWeight: 700, color: '#38bdf8' }}>{row.xp} XP</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h3 style={{ margin: '0 0 0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={18} color="#38bdf8" /> Recent Code Submissions
          </h3>
          <div style={{ display: 'grid', gap: '0.65rem' }}>
            {activity.submissions.map((sub) => (
              <div
                key={sub._id}
                style={{
                  padding: '0.75rem',
                  borderRadius: '10px',
                  background: 'var(--bg-code)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{sub.challengeTitle}</div>
                  <div className="muted" style={{ fontSize: '0.8rem' }}>
                    {sub.username} · {sub.language.toUpperCase()} · {sub.passedTests}/{sub.totalTests} tests
                  </div>
                </div>
                <span className={`badge ${sub.status === 'Passed' ? 'badge-success' : 'badge-danger'}`}>
                  {sub.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 style={{ margin: '0 0 0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={18} color="#10b981" /> Recent Skill Test Attempts
          </h3>
          <div style={{ display: 'grid', gap: '0.65rem' }}>
            {activity.quizAttempts.map((qa) => (
              <div
                key={qa._id}
                style={{
                  padding: '0.75rem',
                  borderRadius: '10px',
                  background: 'var(--bg-code)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{qa.quizTitle}</div>
                  <div className="muted" style={{ fontSize: '0.8rem' }}>
                    {qa.username} · {qa.score}/{qa.totalQuestions} correct
                  </div>
                </div>
                <span className="badge badge-accent">{qa.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
