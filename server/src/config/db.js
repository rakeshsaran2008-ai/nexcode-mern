const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Language = require('../models/Language');
const Challenge = require('../models/Challenge');
const Quiz = require('../models/Quiz');

const languagesSeed = require('../data/languagesSeed');
const challengesSeed = require('../data/challengesSeed');
const quizzesSeed = require('../data/quizzesSeed');

const STORE_DIR = path.join(__dirname, '..', '..', 'data');
const STORE_PATH = path.join(STORE_DIR, 'store.json');
const SEED_VERSION = 8;

let dbMode = 'uninitialized'; // 'mongodb' | 'json-fallback'
let memoryStore = null;

function createInitialJsonStore() {
  const demoPasswordHash = bcrypt.hashSync('demo1234', 10);
  return {
    seedVersion: SEED_VERSION,
    users: [
      {
        _id: 'user-demo-1',
        username: 'alex_dev',
        email: 'alex@codecraft.dev',
        passwordHash: demoPasswordHash,
        preferredLanguage: 'javascript',
        xp: 260,
        streak: 5,
        solvedChallenges: ['two-sum-indices', 'valid-palindrome'],
        completedQuizzes: ['javascript-clean-code-test'],
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      },
      {
        _id: 'user-demo-2',
        username: 'priya_systems',
        email: 'priya@codecraft.dev',
        passwordHash: demoPasswordHash,
        preferredLanguage: 'rust',
        xp: 410,
        streak: 9,
        solvedChallenges: ['two-sum-indices', 'balanced-brackets', 'max-subarray-kadane'],
        completedQuizzes: ['rust-ownership-safety-test', 'python-idioms-test'],
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      },
    ],
    languages: structuredClone(languagesSeed),
    challenges: structuredClone(challengesSeed),
    quizzes: structuredClone(quizzesSeed),
    submissions: [
      {
        _id: 'sub-seed-1',
        userId: 'user-demo-1',
        username: 'alex_dev',
        challengeSlug: 'two-sum-indices',
        challengeTitle: 'Two Sum Indices',
        language: 'javascript',
        code: challengesSeed[0].solutionCode.javascript,
        status: 'Passed',
        executionMode: 'live-sandbox',
        passedTests: 4,
        totalTests: 4,
        executionTimeMs: 4,
        testResults: [],
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
      },
    ],
    quizAttempts: [
      {
        _id: 'qa-seed-1',
        userId: 'user-demo-1',
        username: 'alex_dev',
        quizSlug: 'javascript-clean-code-test',
        quizTitle: 'JavaScript & Async Best Practices',
        languageSlug: 'javascript',
        score: 4,
        totalQuestions: 4,
        percentage: 100,
        xpEarned: 80,
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      },
    ],
  };
}

function loadJsonStore() {
  if (!fs.existsSync(STORE_DIR)) {
    fs.mkdirSync(STORE_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialJsonStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const raw = fs.readFileSync(STORE_PATH, 'utf8');
  const parsed = JSON.parse(raw);

  // Upgrade catalog content while preserving user accounts & submissions
  if ((parsed.seedVersion || 1) < SEED_VERSION) {
    parsed.seedVersion = SEED_VERSION;
    parsed.languages = structuredClone(languagesSeed);
    parsed.challenges = structuredClone(challengesSeed);
    parsed.quizzes = structuredClone(quizzesSeed);
    fs.writeFileSync(STORE_PATH, JSON.stringify(parsed, null, 2), 'utf8');
  }
  return parsed;
}

function saveJsonStore() {
  if (dbMode !== 'json-fallback' || !memoryStore) return;
  if (!fs.existsSync(STORE_DIR)) {
    fs.mkdirSync(STORE_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(memoryStore, null, 2), 'utf8');
}

async function seedMongoIfEmpty() {
  const langCount = await Language.countDocuments();
  if (langCount !== languagesSeed.length) {
    await Language.deleteMany({});
    await Language.insertMany(languagesSeed);
  }
  const chCount = await Challenge.countDocuments();
  if (chCount !== challengesSeed.length) {
    await Challenge.deleteMany({});
    await Challenge.insertMany(challengesSeed);
  }
  const quizCount = await Quiz.countDocuments();
  if (quizCount !== quizzesSeed.length) {
    await Quiz.deleteMany({});
    await Quiz.insertMany(quizzesSeed);
  }
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    const initial = createInitialJsonStore();
    await User.insertMany(initial.users.map(({ _id, ...rest }) => rest));
  }
}

async function connectDatabase() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/codecraft_mern';
  const useJsonOnly = process.env.FORCE_JSON_STORE === 'true';

  if (!useJsonOnly) {
    try {
      const timeoutMs = uri.startsWith('mongodb+srv://') ? 8000 : 2000;
      await mongoose.connect(uri, { serverSelectionTimeoutMS: timeoutMs });
      dbMode = 'mongodb';
      await seedMongoIfEmpty();
      console.log(`[DB] Connected to MongoDB at ${uri}`);
      return dbMode;
    } catch (err) {
      console.warn(`[DB] MongoDB unavailable (${err.message}). Using persistent JSON store fallback.`);
    }
  }

  dbMode = 'json-fallback';
  memoryStore = loadJsonStore();
  return dbMode;
}

function getDbMode() {
  return dbMode;
}

function getJsonStore() {
  if (!memoryStore) {
    memoryStore = loadJsonStore();
  }
  return memoryStore;
}

module.exports = {
  connectDatabase,
  getDbMode,
  getJsonStore,
  saveJsonStore,
  createInitialJsonStore,
};
