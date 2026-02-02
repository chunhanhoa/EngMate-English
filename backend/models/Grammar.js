const mongoose = require('mongoose');

const grammarSchema = new mongoose.Schema({
  ID_NP: {
    type: Number,
    unique: true
  },
  Title_NP: {
    type: String,
    required: true
  },
  Description_NP: {
    type: String,
    required: true
  },
  Content_NP: {
    type: String,
    required: true
  },
  Content: {
    type: String 
  },
  TimeUpload_NP: {
    type: Date,
    default: Date.now
  },
  ID_CD: {
    type: Number,
    default: 0
  },
  TopicName: {
    type: String,
    default: 'Grammar'
    
  },
  Level: {
    type: String,
    enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
    default: 'A1'
  },
  VideoUrl_NP: {
    type: String
  },
  Examples: [{
    type: String
  }],
  ProgressPercentage: {
    type: Number,
    default: 0
  },
  FavoriteByUsers: [{
    type: String
  }],
  
  
  title: {
    type: String
  },
  content: {
    type: String
  },
  examples: [{
    sentence: String,
    translation: String
  }],
  category: {
    type: String,
    
    enum: ['Tenses', 'Conditionals', 'Passive Voice', 'Modal Verbs', 'Articles', 'Prepositions', 'Grammar', 'Basic Grammar', 'Intermediate Grammar', 'Advanced Grammar']
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  
  summary: String,
  id_grammar: Number
});
grammarSchema.virtual('displayTitle').get(function() {
  return this.Title_NP || this.title || 'Untitled Grammar';
});

grammarSchema.virtual('displayContent').get(function() {
  return this.Content_NP || this.content || '';
});

grammarSchema.virtual('displayLevel').get(function() {
  return this.Level || this.level || 'A1';
});

module.exports = mongoose.model('Grammar', grammarSchema, 'Grammar');
