const express = require('express');
const router = express.Router();
const VocabularyWord = require('../models/VocabularyWord');
const Topic = require('../models/Topic');
const { auth, adminAuth } = require('../middleware/auth');

router.get('/topics', async (req, res) => {
  try {
    console.log(' Fetching topics...');
    const topics = await Topic.find({ IsPublished: { $ne: false } }).sort({ ID_CD: 1 });
    console.log(` Found ${topics.length} topics`);
    res.json(topics);
  } catch (error) {
    console.error(' Error fetching topics:', error);
    res.status(500).json({ message: error.message });
  }
});

router.get('/topic/:id', async (req, res) => {
  try {
    const topicId = parseInt(req.params.id);
    const topic = await Topic.findOne({ ID_CD: topicId });
    
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' });
    }
    
    const vocabularies = await VocabularyWord.find({ ID_CD: topicId });
    
    res.json({
      topic: topic,
      vocabularies: vocabularies
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { level, topic, limit } = req.query;
    let query = {};
    
    if (level) query.Level_TV = level;
    if (topic) query.ID_CD = parseInt(topic);
    
    const vocabularies = await VocabularyWord.find(query)
      .limit(limit ? parseInt(limit) : 0);
    
    res.json(vocabularies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const vocab = await VocabularyWord.findOne({ ID_TV: parseInt(req.params.id) });
    if (!vocab) {
      return res.status(404).json({ message: 'Vocabulary not found' });
    }
    res.json(vocab);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const lastVocab = await VocabularyWord.findOne().sort({ ID_TV: -1 });
    const newId = lastVocab ? lastVocab.ID_TV + 1 : 1;
    
    const vocab = new VocabularyWord({
      ID_TV: newId,
      ...req.body
    });
    
    const savedVocab = await vocab.save();
    
    await Topic.findOneAndUpdate(
      { ID_CD: vocab.ID_CD },
      { $inc: { WordCount: 1 } }
    );
    
    res.status(201).json(savedVocab);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/:id', adminAuth, async (req, res) => {
  try {
    const vocabId = parseInt(req.params.id);
    const updateData = req.body;
    
    const vocab = await VocabularyWord.findOneAndUpdate(
      { ID_TV: vocabId },
      updateData,
      { new: true }
    );
    
    if (!vocab) {
      return res.status(404).json({ message: 'Vocabulary not found' });
    }
    
    res.json(vocab);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const vocabId = parseInt(req.params.id);
    
    const vocab = await VocabularyWord.findOneAndDelete({ ID_TV: vocabId });
    
    if (!vocab) {
      return res.status(404).json({ message: 'Vocabulary not found' });
    }
    
    await Topic.findOneAndUpdate(
      { ID_CD: vocab.ID_CD },
      { $inc: { WordCount: -1 } }
    );
    
    res.json({ message: 'Vocabulary deleted successfully', vocabulary: vocab });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
