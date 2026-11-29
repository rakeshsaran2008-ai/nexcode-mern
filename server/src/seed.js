require('dotenv').config();
const mongoose = require('mongoose');
const { connectDatabase, getDbMode, createInitialJsonStore, saveJsonStore } = require('./config/db');
const Language = require('./models/Language');
const Challenge = require('./models/Challenge');
const Quiz = require('./models/Quiz');
const languagesSeed = require('./data/languagesSeed');
const challengesSeed = require('./data/challengesSeed');
const quizzesSeed = require('./data/quizzesSeed');

async function seed() {
  await connectDatabase();
  if (getDbMode() === 'mongodb') {
    await Language.deleteMany({});
    await Challenge.deleteMany({});
    await Quiz.deleteMany({});
    await Language.insertMany(languagesSeed);
    await Challenge.insertMany(challengesSeed);
    await Quiz.insertMany(quizzesSeed);
    console.log('[Seed] MongoDB re-seeded successfully.');
    await mongoose.disconnect();
  } else {
    const fs = require('fs');
    const path = require('path');
    const storePath = path.join(__dirname, '..', 'data', 'store.json');
    fs.mkdirSync(path.dirname(storePath), { recursive: true });
    fs.writeFileSync(storePath, JSON.stringify(createInitialJsonStore(), null, 2), 'utf8');
    saveJsonStore();
    console.log('[Seed] Local JSON store initialized successfully.');
  }
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
