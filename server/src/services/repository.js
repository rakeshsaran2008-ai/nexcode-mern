const crypto = require('crypto');
const { getDbMode, getJsonStore, saveJsonStore } = require('../config/db');
const User = require('../models/User');
const Language = require('../models/Language');
const Challenge = require('../models/Challenge');
const Quiz = require('../models/Quiz');
const Submission = require('../models/Submission');
const QuizAttempt = require('../models/QuizAttempt');

function isMongo() {
  return getDbMode() === 'mongodb';
}

function normalizeDoc(doc) {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject({ flattenMaps: true }) : { ...doc };
  if (plain.starterCode instanceof Map) {
    plain.starterCode = Object.fromEntries(plain.starterCode);
  }
  if (plain.solutionCode instanceof Map) {
    plain.solutionCode = Object.fromEntries(plain.solutionCode);
  }
  return plain;
}

const repository = {
  async listLanguages({ category, search } = {}) {
    let items;
    if (isMongo()) {
      items = (await Language.find().lean()).map(normalizeDoc);
    } else {
      items = getJsonStore().languages;
    }
    return items.filter((lang) => {
      const catOk = !category || category === 'All' || lang.category === category;
      const q = (search || '').trim().toLowerCase();
      const searchOk =
        !q ||
        lang.name.toLowerCase().includes(q) ||
        lang.tagline.toLowerCase().includes(q) ||
        lang.practices.some(
          (p) => p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q)
        );
      return catOk && searchOk;
    });
  },

  async getLanguageBySlug(slug) {
    const clean = String(slug).toLowerCase();
    if (isMongo()) {
      return normalizeDoc(await Language.findOne({ slug: clean }));
    }
    return getJsonStore().languages.find((l) => l.slug === clean) || null;
  },

  async addPracticeToLanguage(slug, practice) {
    const clean = String(slug).toLowerCase();
    const newPractice = {
      id: `custom-${crypto.randomBytes(4).toString('hex')}`,
      title: practice.title,
      category: practice.category || 'Community Tip',
      level: practice.level || 'Intermediate',
      summary: practice.summary,
      badCode: practice.badCode,
      goodCode: practice.goodCode,
      whyItMatters: practice.whyItMatters,
      author: practice.author || 'Community Contributor',
    };

    if (isMongo()) {
      const lang = await Language.findOne({ slug: clean });
      if (!lang) return null;
      lang.practices.unshift(newPractice);
      await lang.save();
      return normalizeDoc(lang);
    }

    const store = getJsonStore();
    const lang = store.languages.find((l) => l.slug === clean);
    if (!lang) return null;
    lang.practices.unshift(newPractice);
    saveJsonStore();
    return lang;
  },

  async listChallenges({ difficulty, language } = {}) {
    let items;
    if (isMongo()) {
      items = (await Challenge.find()).map(normalizeDoc);
    } else {
      items = getJsonStore().challenges;
    }
    return items.filter((ch) => {
      const diffOk = !difficulty || difficulty === 'All' || ch.difficulty === difficulty;
      const langOk = !language || language === 'All' || ch.supportedLanguages.includes(language);
      return diffOk && langOk;
    });
  },

  async getChallengeBySlug(slug) {
    const clean = String(slug).toLowerCase();
    if (isMongo()) {
      return normalizeDoc(await Challenge.findOne({ slug: clean }));
    }
    return getJsonStore().challenges.find((c) => c.slug === clean) || null;
  },

  async listQuizzes({ language } = {}) {
    let items;
    if (isMongo()) {
      items = (await Quiz.find()).map(normalizeDoc);
    } else {
      items = getJsonStore().quizzes;
    }
    return items.filter((q) => !language || language === 'All' || q.languageSlug === language);
  },

  async getQuizBySlug(slug) {
    const clean = String(slug).toLowerCase();
    if (isMongo()) {
      return normalizeDoc(await Quiz.findOne({ slug: clean }));
    }
    return getJsonStore().quizzes.find((q) => q.slug === clean) || null;
  },

  async findUserByEmailOrUsername(email, username) {
    const emailLower = String(email || '').toLowerCase();
    const userLower = String(username || '').toLowerCase();
    if (isMongo()) {
      return normalizeDoc(
        await User.findOne({
          $or: [{ email: emailLower }, { username }],
        })
      );
    }
    return (
      getJsonStore().users.find(
        (u) => u.email.toLowerCase() === emailLower || u.username.toLowerCase() === userLower
      ) || null
    );
  },

  async findUserById(id) {
    if (isMongo()) {
      return normalizeDoc(await User.findById(id));
    }
    return getJsonStore().users.find((u) => u._id === id) || null;
  },

  async findUserByPhone(phone) {
    const cleanPhone = String(phone || '').replace(/\s+/g, '');
    if (!cleanPhone) return null;
    if (isMongo()) {
      return normalizeDoc(await User.findOne({ phone: cleanPhone }));
    }
    return getJsonStore().users.find((u) => (u.phone || '') === cleanPhone) || null;
  },

  async createUser({
    username,
    fullName = '',
    email,
    phone = '',
    phoneVerified = false,
    passwordHash = '',
    authProvider = 'local',
    googleId = '',
    preferredLanguage,
  }) {
    if (isMongo()) {
      const created = await User.create({
        username,
        fullName,
        email: email.toLowerCase(),
        phone,
        phoneVerified,
        passwordHash,
        authProvider,
        googleId,
        preferredLanguage: preferredLanguage || 'javascript',
      });
      return normalizeDoc(created);
    }
    const store = getJsonStore();
    const user = {
      _id: `user-${crypto.randomBytes(6).toString('hex')}`,
      username,
      fullName,
      email: email.toLowerCase(),
      phone,
      phoneVerified,
      passwordHash,
      authProvider,
      googleId,
      preferredLanguage: preferredLanguage || 'javascript',
      xp: 0,
      streak: 1,
      solvedChallenges: [],
      completedQuizzes: [],
      completedLessons: [],
      createdAt: new Date().toISOString(),
    };
    store.users.push(user);
    saveJsonStore();
    return user;
  },

  async completeLesson(userId, lessonId) {
    if (!userId || userId === 'guest') {
      return { lessonId, xpAwarded: 0, guest: true };
    }
    if (isMongo()) {
      const user = await User.findById(userId);
      if (!user) return null;
      user.completedLessons = user.completedLessons || [];
      let xpAwarded = 0;
      if (!user.completedLessons.includes(lessonId)) {
        user.completedLessons.push(lessonId);
        xpAwarded = 15;
        user.xp += xpAwarded;
        await user.save();
      }
      return { lessonId, xpAwarded, completedLessons: user.completedLessons, xp: user.xp };
    }

    const store = getJsonStore();
    const user = store.users.find((u) => u._id === userId);
    if (!user) return null;
    user.completedLessons = user.completedLessons || [];
    let xpAwarded = 0;
    if (!user.completedLessons.includes(lessonId)) {
      user.completedLessons.push(lessonId);
      xpAwarded = 15;
      user.xp += xpAwarded;
      saveJsonStore();
    }
    return { lessonId, xpAwarded, completedLessons: user.completedLessons, xp: user.xp };
  },

  async recordSubmission(payload) {
    if (isMongo()) {
      const created = await Submission.create(payload);
      if (payload.status === 'Passed' && payload.userId && payload.userId !== 'guest') {
        const user = await User.findById(payload.userId);
        if (user && !user.solvedChallenges.includes(payload.challengeSlug)) {
          user.solvedChallenges.push(payload.challengeSlug);
          user.xp += payload.pointsEarned || 50;
          await user.save();
        }
      }
      return normalizeDoc(created);
    }

    const store = getJsonStore();
    const entry = {
      _id: `sub-${crypto.randomBytes(6).toString('hex')}`,
      ...payload,
      createdAt: new Date().toISOString(),
    };
    store.submissions.unshift(entry);
    if (payload.status === 'Passed' && payload.userId && payload.userId !== 'guest') {
      const user = store.users.find((u) => u._id === payload.userId);
      if (user && !user.solvedChallenges.includes(payload.challengeSlug)) {
        user.solvedChallenges.push(payload.challengeSlug);
        user.xp += payload.pointsEarned || 50;
      }
    }
    saveJsonStore();
    return entry;
  },

  async recordQuizAttempt(payload) {
    if (isMongo()) {
      const created = await QuizAttempt.create(payload);
      if (payload.userId && payload.userId !== 'guest') {
        const user = await User.findById(payload.userId);
        if (user) {
          const already = user.completedQuizzes.includes(payload.quizSlug);
          if (!already) {
            user.completedQuizzes.push(payload.quizSlug);
            user.xp += payload.xpEarned || 0;
            await user.save();
          }
        }
      }
      return normalizeDoc(created);
    }

    const store = getJsonStore();
    const entry = {
      _id: `qa-${crypto.randomBytes(6).toString('hex')}`,
      ...payload,
      createdAt: new Date().toISOString(),
    };
    store.quizAttempts.unshift(entry);
    if (payload.userId && payload.userId !== 'guest') {
      const user = store.users.find((u) => u._id === payload.userId);
      if (user && !user.completedQuizzes.includes(payload.quizSlug)) {
        user.completedQuizzes.push(payload.quizSlug);
        user.xp += payload.xpEarned || 0;
      }
    }
    saveJsonStore();
    return entry;
  },

  async listSubmissions({ userId, challengeSlug, limit = 20 } = {}) {
    if (isMongo()) {
      const query = {};
      if (userId) query.userId = userId;
      if (challengeSlug) query.challengeSlug = challengeSlug;
      const rows = await Submission.find(query).sort({ createdAt: -1 }).limit(limit);
      return rows.map(normalizeDoc);
    }
    let items = getJsonStore().submissions;
    if (userId) items = items.filter((s) => s.userId === userId);
    if (challengeSlug) items = items.filter((s) => s.challengeSlug === challengeSlug);
    return items.slice(0, limit);
  },

  async listQuizAttempts({ userId, limit = 20 } = {}) {
    if (isMongo()) {
      const query = userId ? { userId } : {};
      const rows = await QuizAttempt.find(query).sort({ createdAt: -1 }).limit(limit);
      return rows.map(normalizeDoc);
    }
    const items = getJsonStore().quizAttempts;
    const filtered = userId ? items.filter((a) => a.userId === userId) : items;
    return filtered.slice(0, limit);
  },

  async getLeaderboard(limit = 10) {
    let users;
    if (isMongo()) {
      users = (await User.find().sort({ xp: -1 }).limit(limit)).map(normalizeDoc);
    } else {
      users = [...getJsonStore().users].sort((a, b) => b.xp - a.xp).slice(0, limit);
    }
    return users.map((u, idx) => ({
      rank: idx + 1,
      id: String(u._id),
      username: u.username,
      preferredLanguage: u.preferredLanguage,
      xp: u.xp,
      streak: u.streak,
      solvedCount: (u.solvedChallenges || []).length,
      quizzesCount: (u.completedQuizzes || []).length,
    }));
  },
};

module.exports = repository;
