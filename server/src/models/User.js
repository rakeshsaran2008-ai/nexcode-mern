const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, minlength: 2, maxlength: 40 },
    fullName: { type: String, trim: true, default: '' },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    phoneVerified: { type: Boolean, default: false },
    passwordHash: { type: String, default: '' },
    authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
    googleId: { type: String, default: '' },
    preferredLanguage: { type: String, default: 'javascript' },
    xp: { type: Number, default: 0 },
    streak: { type: Number, default: 1 },
    solvedChallenges: [{ type: String }],
    completedQuizzes: [{ type: String }],
    completedLessons: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
