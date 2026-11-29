const express = require('express');
const repository = require('../services/repository');
const { executeChallengeCode } = require('../services/codeRunner');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { difficulty, language } = req.query;
    const challenges = await repository.listChallenges({ difficulty, language });
    return res.json({ challenges });
  } catch (err) {
    return next(err);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const challenge = await repository.getChallengeBySlug(req.params.slug);
    if (!challenge) {
      return res.status(404).json({ error: 'Challenge not found.' });
    }
    return res.json({ challenge });
  } catch (err) {
    return next(err);
  }
});

router.get('/:slug/submissions', optionalAuth, async (req, res, next) => {
  try {
    const submissions = await repository.listSubmissions({
      challengeSlug: req.params.slug,
      limit: 15,
    });
    return res.json({ submissions });
  } catch (err) {
    return next(err);
  }
});

router.post('/:slug/run', optionalAuth, async (req, res, next) => {
  try {
    const { code, language, saveSubmission, customCases } = req.body || {};
    if (!code || !language) {
      return res.status(400).json({ error: 'Both code and language are required.' });
    }

    const challenge = await repository.getChallengeBySlug(req.params.slug);
    if (!challenge) {
      return res.status(404).json({ error: 'Challenge not found.' });
    }

    const result = await executeChallengeCode({ code, language, challenge, customCases });

    let submission = null;
    if (saveSubmission === true) {
      submission = await repository.recordSubmission({
        userId: req.user?.id || 'guest',
        username: req.user?.username || 'Guest Developer',
        challengeSlug: challenge.slug,
        challengeTitle: challenge.title,
        language,
        code,
        status: result.status,
        executionMode: result.executionMode,
        passedTests: result.passedTests,
        totalTests: result.totalTests,
        executionTimeMs: result.executionTimeMs,
        testResults: result.testResults,
        pointsEarned: challenge.points,
      });
    }

    return res.json({ result, submission });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
