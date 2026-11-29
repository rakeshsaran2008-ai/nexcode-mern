const API_BASE = import.meta.env.VITE_API_URL || '/api';

function getStoredToken() {
  return localStorage.getItem('codecraft_token');
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const apiClient = {
  getHealth: () => request('/health'),

  // Auth
  getAuthConfig: () => request('/auth/config'),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  sendOtp: (payload) =>
    request('/auth/send-otp', { method: 'POST', body: JSON.stringify(payload) }),
  verifyOtpRegister: (payload) =>
    request('/auth/verify-otp-register', { method: 'POST', body: JSON.stringify(payload) }),
  googleLogin: (payload) =>
    request('/auth/google', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me'),

  // Languages & Coding Practices
  getLanguages: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.category && params.category !== 'All') qs.set('category', params.category);
    if (params.search) qs.set('search', params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/languages${suffix}`);
  },
  getLanguage: (slug) => request(`/languages/${encodeURIComponent(slug)}`),
  addPractice: (slug, payload) =>
    request(`/languages/${encodeURIComponent(slug)}/practices`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  completeLesson: (slug, lessonId) =>
    request(`/languages/${encodeURIComponent(slug)}/lessons/${encodeURIComponent(lessonId)}/complete`, {
      method: 'POST',
    }),
  runPlayground: (payload) =>
    request('/languages/playground', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Challenges & Execution
  getChallenges: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.difficulty && params.difficulty !== 'All') qs.set('difficulty', params.difficulty);
    if (params.language && params.language !== 'All') qs.set('language', params.language);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/challenges${suffix}`);
  },
  getChallenge: (slug) => request(`/challenges/${encodeURIComponent(slug)}`),
  getChallengeSubmissions: (slug) => request(`/challenges/${encodeURIComponent(slug)}/submissions`),
  runChallenge: (slug, payload) =>
    request(`/challenges/${encodeURIComponent(slug)}/run`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Skill Quizzes (Basic / Intermediate / Advanced Hybrid Assessments)
  getQuizzes: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.language && params.language !== 'All') qs.set('language', params.language);
    if (params.difficulty && params.difficulty !== 'All') qs.set('difficulty', params.difficulty);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/quizzes${suffix}`);
  },
  getQuiz: (slug) => request(`/quizzes/${encodeURIComponent(slug)}`),
  runQuizTask: (slug, taskIndex, code) =>
    request(`/quizzes/${encodeURIComponent(slug)}/run-task`, {
      method: 'POST',
      body: JSON.stringify({ taskIndex, code }),
    }),
  submitQuiz: (slug, solutions) =>
    request(`/quizzes/${encodeURIComponent(slug)}/submit`, {
      method: 'POST',
      body: JSON.stringify({ solutions }),
    }),

  // Leaderboard & Activity
  getLeaderboard: () => request('/stats/leaderboard'),
  getActivity: (mine = false) => request(`/stats/activity${mine ? '?mine=true' : ''}`),
};
