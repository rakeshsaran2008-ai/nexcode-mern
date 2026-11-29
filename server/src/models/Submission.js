const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
  {
    userId: { type: String, default: 'guest' },
    username: { type: String, default: 'Guest Developer' },
    challengeSlug: { type: String, required: true },
    challengeTitle: { type: String, required: true },
    language: { type: String, required: true },
    code: { type: String, required: true },
    status: { type: String, enum: ['Passed', 'Failed', 'Error'], required: true },
    executionMode: { type: String, default: 'live-sandbox' },
    passedTests: { type: Number, default: 0 },
    totalTests: { type: Number, default: 0 },
    executionTimeMs: { type: Number, default: 0 },
    testResults: [{ type: mongoose.Schema.Types.Mixed }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Submission', submissionSchema);
