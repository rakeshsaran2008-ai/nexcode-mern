const challengesSeed = require('./challengesSeed');

const LANGUAGES = [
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

const LEVELS = [
  { level: 'Basic', diff: 'Easy', time: 900 },
  { level: 'Intermediate', diff: 'Medium', time: 1200 },
  { level: 'Advanced', diff: 'Hard', time: 1500 },
];

function pickFiveTasks(langSlug, targetDiff) {
  const pool = challengesSeed.filter((c) => c.supportedLanguages.includes(langSlug));
  const preferred = pool.filter((c) => c.difficulty === targetDiff);
  const rest = pool.filter((c) => c.difficulty !== targetDiff);
  const chosen = [...preferred, ...rest].slice(0, 5);

  return chosen.map((ch, idx) => ({
    id: `${langSlug}-${targetDiff.toLowerCase()}-q${idx + 1}`,
    title: ch.title,
    prompt: ch.description,
    functionName: ch.functionName,
    starterCode: ch.starterCode[langSlug] || '',
    solutionCode: ch.solutionCode[langSlug] || '',
    testCases: ch.testCases,
  }));
}

const quizzesSeed = [];

for (const lang of LANGUAGES) {
  for (const lvl of LEVELS) {
    const tasks = pickFiveTasks(lang.slug, lvl.diff);
    quizzesSeed.push({
      slug: `${lang.slug}-${lvl.level.toLowerCase()}-test`,
      title: `${lang.name} ${lvl.level}`,
      languageSlug: lang.slug,
      difficulty: lvl.level,
      timeLimitSeconds: lvl.time,
      description: `5 hands-on ${lang.name} ${lvl.level.toLowerCase()} coding & problem-solving questions.`,
      tasks,
    });
  }
}

module.exports = quizzesSeed;
