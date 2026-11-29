const mongoose = require('mongoose');

const practiceItemSchema = new mongoose.Schema({
  id: { type: String, required: true },
  title: { type: String, required: true },
  category: { type: String, required: true },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Intermediate' },
  summary: { type: String, required: true },
  badCode: { type: String, required: true },
  goodCode: { type: String, required: true },
  whyItMatters: { type: String, required: true },
  author: { type: String, default: 'NexCode Editorial' },
});

const lessonExampleSchema = new mongoose.Schema({
  title: { type: String, default: 'Example' },
  code: { type: String, required: true },
  output: { type: String, default: '' },
});

const lessonSchema = new mongoose.Schema({
  id: { type: String, required: true },
  order: { type: Number, required: true },
  module: { type: String, required: true },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  title: { type: String, required: true },
  summary: { type: String, required: true },
  note: { type: String, default: '' },
  analogy: { type: String, default: '' },
  explanation: { type: String, required: true },
  steps: [{ type: String }],
  examples: [lessonExampleSchema],
  syntaxCode: { type: String, required: true },
  expectedOutput: { type: String, default: '' },
  lineByLine: [{ code: String, meaning: String }],
  keyTakeaways: [{ type: String }],
  tryItPrompt: { type: String, default: '' },
});

const languageSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true },
    name: { type: String, required: true },
    tagline: { type: String, required: true },
    category: { type: String, required: true },
    paradigms: [{ type: String }],
    accentColor: { type: String, default: '#38bdf8' },
    badge: { type: String, required: true },
    executionMode: { type: String, enum: ['live-sandbox', 'structured-eval'], default: 'structured-eval' },
    description: { type: String, required: true },
    commonPitfalls: [{ type: String }],
    practices: [practiceItemSchema],
    learningPath: [lessonSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Language', languageSchema);
