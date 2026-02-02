const mongoose = require('mongoose');

const vocabularySchema = new mongoose.Schema({
  word: {
    type: String,
    required: true,
    trim: true
  },
  meaning: {
    type: String,
    required: true
  },
  pronunciation: {
    type: String,
    required: true
  },
  example: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Animals', 'Food', 'Technology', 'Business', 'Daily Life', 'Sports', 'Education', 'Travel']
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Vocabulary', vocabularySchema);
