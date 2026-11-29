const express = require('express');
const repository = require('../services/repository');
const { executeChallengeCode } = require('../services/codeRunner');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

function stripSolutions(quiz) {
  return {
    ...quiz,
    tasks: (quiz.tasks || []).map(({ solutionCode, ...safeTask }) => safeTask),
  };
}

router.get('/', async (req, res, next) => {
  try {
    const { language, difficulty } = req.query;
    let quizzes = await repository.listQuizzes({ language });
    if (difficulty && difficulty !== 'All') {
      quizzes = quizzes.filter((q) => q.difficulty === difficulty);
    }
    return res.json({ quizzes: quizzes.map(stripSolutions) });
  } catch (err) {
    return next(err);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const quiz = await repository.getQuizBySlug(req.params.slug);
    if (!quiz) {
      return res.status(404).json({ error: 'Skill test not found.' });
    }
    return res.json({ quiz: stripSolutions(quiz) });
  } catch (err) {
    return next(err);
  }
});

router.post('/:slug/run-task', optionalAuth, async (req, res, next) => {
  try {
    const { taskIndex = 0, code } = req.body || {};
    const quiz = await repository.getQuizBySlug(req.params.slug);
    const task = quiz?.tasks?.[taskIndex];
    if (!quiz || !task) {
      return res.status(404).json({ error: 'Task not found in this skill test.' });
    }
    const result = await executeChallengeCode({
      code: code || '',
      language: quiz.languageSlug,
      challenge: {
        functionName: task.functionName,
        testCases: task.testCases,
      },
    });
    return res.json({ result });
  } catch (err) {
    return next(err);
  }
});

router.post('/:slug/submit', optionalAuth, async (req, res, next) => {
  try {
    const { solutions } = req.body || {};
    if (!Array.isArray(solutions)) {
      return res.status(400).json({ error: 'solutions array is required.' });
    }

    const quiz = await repository.getQuizBySlug(req.params.slug);
    if (!quiz) {
      return res.status(404).json({ error: 'Skill test not found.' });
    }

    const tasks = quiz.tasks || [];
    const review = [];
    let score = 0;

    for (let i = 0; i < tasks.length; i++) {
      const task = tasks[i];
      const userCode = typeof solutions[i] === 'string' ? solutions[i] : '';
      let taskResult;
      if (userCode.trim().length > 0) {
        taskResult = await executeChallengeCode({
          code: userCode,
          language: quiz.languageSlug,
          challenge: {
            functionName: task.functionName,
            testCases: task.testCases,
          },
        });
      } else {
        taskResult = {
          status: 'Failed',
          error: 'No code submitted for this question.',
          passedTests: 0,
          totalTests: task.testCases.length,
          testResults: [],
        };
      }

      const passed = taskResult.status === 'Passed';
      if (passed) score += 1;

      review.push({
        id: task.id,
        title: task.title,
        passed,
        result: taskResult,
        solutionCode: task.solutionCode,
      });
    }

    const totalQuestions = tasks.length;
    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const xpEarned = score * 30;

    const attempt = await repository.recordQuizAttempt({
      userId: req.user?.id || 'guest',
      username: req.user?.username || 'Guest Developer',
      quizSlug: quiz.slug,
      quizTitle: quiz.title,
      languageSlug: quiz.languageSlug,
      score,
      totalQuestions,
      percentage,
      xpEarned,
    });

    return res.json({
      attempt,
      score,
      totalQuestions,
      percentage,
      xpEarned,
      review,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
