import React, { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { apiClient } from './api/client';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import LearnPage from './pages/LearnPage';
import LanguagesPage from './pages/LanguagesPage';
import LanguageDetailPage from './pages/LanguageDetailPage';
import ArenaPage from './pages/ArenaPage';
import TestsPage from './pages/TestsPage';
import LeaderboardPage from './pages/LeaderboardPage';

export default function App() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    apiClient
      .getHealth()
      .then((res) => setHealth(res))
      .catch(() => setHealth(null));
  }, []);

  return (
    <div className="app-shell">
      <Navbar health={health} />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage health={health} />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/languages" element={<LanguagesPage />} />
          <Route path="/languages/:slug" element={<LanguageDetailPage />} />
          <Route path="/arena" element={<ArenaPage />} />
          <Route path="/tests" element={<TestsPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
        </Routes>
      </main>
      <footer className="footer">
        NexCode · Full-Stack MERN (MongoDB, Express, React, Node.js) Multi-Language Learning, Coding Practices & Testing Platform
      </footer>
    </div>
  );
}
