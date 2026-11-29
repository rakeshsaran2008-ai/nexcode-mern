const mongoose = require('mongoose');

const codingTaskSchema = new mongoose.Schema({
  id: { type: String, required: true },
  title: { type: String, required: true },
  prompt: { type: String, required: true },
  functionName: { type: String, required: true },
  starterCode: { type: String, required: true },
  solutionCode: { type: String, required: true },
  testCases: [{ type: mongoose.Schema.Types.Mixed }],
});

const quizSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true },
    title: { type: String, required: true },
    languageSlug: { type: String, required: true },
    difficulty: { type: String, enum: ['Basic', 'Intermediate', 'Advanced'], default: 'Intermediate' },
    timeLimitSeconds: { type: Number, default: 600 },
    description: { type: String, required: true },
    tasks: [codingTaskSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Quiz', quizSchema);
