const express = require('express');
const repository = require('../services/repository');
const { runPlaygroundCode } = require('../services/codeRunner');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/playground', async (req, res, next) => {
  try {
    const { code, language, fallbackOutput } = req.body || {};
    const result = await runPlaygroundCode({ code, language, fallbackOutput });
    return res.json({ result });
  } catch (err) {
    return next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const languages = await repository.listLanguages({ category, search });
    return res.json({ languages });
  } catch (err) {
    return next(err);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const language = await repository.getLanguageBySlug(req.params.slug);
    if (!language) {
      return res.status(404).json({ error: 'Language not found.' });
    }
    return res.json({ language });
  } catch (err) {
    return next(err);
  }
});

router.post('/:slug/practices', optionalAuth, async (req, res, next) => {
  try {
    const { title, category, level, summary, badCode, goodCode, whyItMatters } = req.body || {};
    if (!title || !summary || !badCode || !goodCode || !whyItMatters) {
      return res.status(400).json({
        error: 'title, summary, badCode, goodCode, and whyItMatters are required.',
      });
    }

    const updated = await repository.addPracticeToLanguage(req.params.slug, {
      title: title.trim(),
      category: category?.trim() || 'Best Practice',
      level: ['Beginner', 'Intermediate', 'Advanced'].includes(level) ? level : 'Intermediate',
      summary: summary.trim(),
      badCode,
      goodCode,
      whyItMatters: whyItMatters.trim(),
      author: req.user?.username || 'Community Developer',
    });

    if (!updated) {
      return res.status(404).json({ error: 'Target language not found.' });
    }
    return res.status(201).json({ language: updated });
  } catch (err) {
    return next(err);
  }
});

router.post('/:slug/lessons/:lessonId/complete', optionalAuth, async (req, res, next) => {
  try {
    const language = await repository.getLanguageBySlug(req.params.slug);
    if (!language) {
      return res.status(404).json({ error: 'Language not found.' });
    }
    const lesson = (language.learningPath || []).find((l) => l.id === req.params.lessonId);
    if (!lesson) {
      return res.status(404).json({ error: 'Lesson not found.' });
    }
    const result = await repository.completeLesson(req.user?.id || 'guest', lesson.id);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
