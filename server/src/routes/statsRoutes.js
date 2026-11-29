const express = require('express');
const repository = require('../services/repository');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/leaderboard', async (_req, res, next) => {
  try {
    const leaderboard = await repository.getLeaderboard(10);
    return res.json({ leaderboard });
  } catch (err) {
    return next(err);
  }
});

router.get('/activity', optionalAuth, async (req, res, next) => {
  try {
    const mineOnly = req.query.mine === 'true' && req.user?.id;
    const userId = mineOnly ? req.user.id : undefined;
    const [submissions, quizAttempts] = await Promise.all([
      repository.listSubmissions({ userId, limit: 15 }),
      repository.listQuizAttempts({ userId, limit: 15 }),
    ]);
    return res.json({ submissions, quizAttempts });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
