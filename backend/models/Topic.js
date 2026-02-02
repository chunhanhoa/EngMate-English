const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  ID_CD: {
    type: Number,
    required: true,
    unique: true
  },
  Name_CD: {
    type: String,
    required: true
  },
  Description_CD: {
    type: String,
    required: true
  },
  Level: {
    type: String,
    required: true,
    enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  },
  IconPath: {
    type: String,
    required: true
  },
  BackgroundColor: {
    type: String,
    default: '#f8f9fa'
  },
  WordCount: {
    type: Number,
    default: 0
  },
  CreatedDate: {
    type: Date,
    default: Date.now
  },
  IsPublished: {
    type: Boolean,
    default: true
  }
}, { collection: 'Topics' });

module.exports = mongoose.model('Topic', topicSchema);
