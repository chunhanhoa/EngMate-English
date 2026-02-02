const mongoose = require('mongoose');

const userStatisticsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  totalTests: {
    type: Number,
    default: 0
  },
  completedTests: {
    type: Number,
    default: 0
  },
  averageScore: {
    type: Number,
    default: 0
  },
  totalVocabulary: {
    type: Number,
    default: 0
  },
  learnedVocabulary: {
    type: Number,
    default: 0
  },
  totalGrammar: {
    type: Number,
    default: 0
  },
  learnedGrammar: {
    type: Number,
    default: 0
  },
  studyStreak: {
    type: Number,
    default: 0
  },
  totalStudyTime: {
    type: Number,
    default: 0 // Tính bằng phút
  },
  lastStudyDate: {
    type: Date
  },
  achievements: [{
    achievementId: String,
    achievementName: String,
    unlockedAt: Date
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { collection: 'UserStatistics' });


userStatisticsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('UserStatistics', userStatisticsSchema, 'UserStatistics');
