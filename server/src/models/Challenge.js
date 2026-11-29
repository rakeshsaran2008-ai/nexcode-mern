const mongoose = require('mongoose');

const testCaseSchema = new mongoose.Schema({
  id: { type: String, required: true },
  description: { type: String, required: true },
  input: { type: mongoose.Schema.Types.Mixed, required: true },
  expectedOutput: { type: mongoose.Schema.Types.Mixed, required: true },
});

const challengeSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true },
    title: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Easy' },
    category: { type: String, required: true },
    points: { type: Number, default: 50 },
    functionName: { type: String, required: true },
    supportedLanguages: [{ type: String }],
    tags: [{ type: String }],
    description: { type: String, required: true },
    constraints: [{ type: String }],
    hints: [{ type: String }],
    starterCode: { type: Map, of: String },
    solutionCode: { type: Map, of: String },
    testCases: [testCaseSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Challenge', challengeSchema);
