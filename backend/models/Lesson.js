const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  LessonId: {
    type: Number,
    required: true,
    unique: true
  },
  Title: {
    type: String,
    required: true
  },
  Description: {
    type: String,
    required: true
  },
  Content: {
    type: String,
    required: true
  },
  TopicId: {
    type: Number,
    required: true
  },
  Level: {
    type: String,
    required: true,
    enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  },
  Duration: {
    type: Number,
    required: true
  },
  CreatedDate: {
    type: Date,
    default: Date.now
  },
  VideoUrl: {
    type: String
  },
  Order: {
    type: Number,
    default: 1
  },
  IsPublished: {
    type: Boolean,
    default: true
  },
  AuthorId: {
    type: String,
    required: true
  }
});

module.exports = mongoose.model('Lesson', lessonSchema, 'Exercises');
