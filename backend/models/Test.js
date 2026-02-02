const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionId: {
    type: Number,
    required: true
  },
  question: {
    type: String,
    required: true
  },
  options: [{
    type: String,
    required: true
  }],
  correctAnswer: {
    type: Number,
    required: true,
    min: 0,
    max: 3
  },
  explanation: {
    type: String,
    default: ''
  }
});

const testSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Grammar', 'Vocabulary', 'Reading', 'Listening', 'Writing', 'Speaking']
  },
  level: {
    type: String,
    required: true,
    enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  },
  duration: {
    type: Number,
    required: true,
    default: 15 
  },
  questions: [questionSchema],
  imageUrl: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  totalQuestions: {
    type: Number,
    default: function() {
      return this.questions.length;
    }
  }
});


testSchema.pre('save', function(next) {
  this.totalQuestions = this.questions.length;
  this.updatedAt = new Date();
  next();
});


testSchema.virtual('difficultyDisplay').get(function() {
  const difficultyMap = {
    'A1': 'Cơ bản',
    'A2': 'Sơ cấp',
    'B1': 'Trung cấp',
    'B2': 'Trung cấp cao',
    'C1': 'Nâng cao',
    'C2': 'Thành thạo'
  };
  return difficultyMap[this.level] || this.level;
});

module.exports = mongoose.model('Test', testSchema, 'Tests');
