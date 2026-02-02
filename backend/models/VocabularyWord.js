const mongoose = require('mongoose');

const vocabularyWordSchema = new mongoose.Schema({
  ID_TV: {
    type: Number,
    required: true,
    unique: true
  },
  Word_TV: {
    type: String,
    required: true
  },
  Meaning_TV: {
    type: String,
    required: true
  },
  Example_TV: {
    type: String
  },
  Audio_TV: {
    type: String
  },
  Image_TV: {
    type: String
  },
  Level_TV: {
    type: String,
    required: true,
    enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  },
  ID_CD: {
    type: Number,
    required: true
  },
  ID_LT: {
    type: String
  },
  PartOfSpeech: {
    type: String,
    required: true
  },
  TopicName: {
    type: String
  },
  Example_Meaning: {
    type: String
  },
  IsFavorite: {
    type: Boolean,
    default: false
  }
}, { collection: 'Vocabularies' });

module.exports = mongoose.model('VocabularyWord', vocabularyWordSchema);
