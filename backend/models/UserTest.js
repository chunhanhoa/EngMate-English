const mongoose = require('mongoose');

const userTestSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  testId: {
    type: String,
    ref: 'Test',
    required: true
  },
  testTitle: {
    type: String,
    required: true
  },
  testCategory: {
    type: String,
    required: true
  },
  testLevel: {
    type: String,
    required: true
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  correctCount: {
    type: Number,
    required: true,
    min: 0
  },
  totalQuestions: {
    type: Number,
    required: true,
    min: 1
  },
  timeTaken: {
    type: String,
    required: true 
  },
  userAnswers: [{
    type: Number,
    min: 0,
    max: 3
  }],
  completedAt: {
    type: Date,
    default: Date.now
  },
  imageUrl: {
    type: String,
    default: ''
  }
});


userTestSchema.index({ userId: 1, completedAt: -1 });
userTestSchema.index({ testId: 1 });
userTestSchema.index({ testCategory: 1, testLevel: 1 });
userTestSchema.virtual('percentageDisplay').get(function() {
  return `${this.score}%`;
});


userTestSchema.virtual('gradeDisplay').get(function() {
  if (this.score >= 90) return 'Xuất sắc';
  if (this.score >= 80) return 'Giỏi';
  if (this.score >= 70) return 'Khá';
  if (this.score >= 60) return 'Trung bình';
  return 'Yếu';
});


userTestSchema.virtual('timeInSeconds').get(function() {
  const parts = this.timeTaken.split(':');
  return parseInt(parts[0]) * 60 + parseInt(parts[1]);
});


userTestSchema.statics.getUserStats = async function(userId) {
  const stats = await this.aggregate([
    { $match: { userId: mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        totalTests: { $sum: 1 },
        averageScore: { $avg: '$score' },
        bestScore: { $max: '$score' },
        totalCorrect: { $sum: '$correctCount' },
        totalQuestions: { $sum: '$totalQuestions' }
      }
    }
  ]);
  
  return stats[0] || {
    totalTests: 0,
    averageScore: 0,
    bestScore: 0,
    totalCorrect: 0,
    totalQuestions: 0
  };
};

module.exports = mongoose.model('UserTest', userTestSchema, 'UserTests');
