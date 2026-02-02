const express = require('express');
const router = express.Router();
const Lesson = require('../models/Lesson');
const { auth, adminAuth } = require('../middleware/auth');
router.get('/', async (req, res) => {
  try {
    const { level, topicId, limit } = req.query;
    let query = { IsPublished: true };
    
    if (level) query.Level = level;
    if (topicId) query.TopicId = parseInt(topicId);
    
    const exercises = await Lesson.find(query)
      .sort({ Order: 1 })
      .limit(limit ? parseInt(limit) : 0);
    
    res.json(exercises);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/topic/:id', async (req, res) => {
  try {
    const topicId = parseInt(req.params.id);
    
    const exercises = await Lesson.find({ 
      TopicId: topicId,
      IsPublished: true 
    }).sort({ Order: 1 });
    
    res.json(exercises);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const exercise = await Lesson.findOne({ 
      LessonId: parseInt(req.params.id) 
    });
    
    if (!exercise) {
      return res.status(404).json({ message: 'Exercise not found' });
    }
    
    res.json(exercise);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', adminAuth, async (req, res) => {
  try {
    const lastLesson = await Lesson.findOne().sort({ LessonId: -1 });
    const newId = lastLesson ? lastLesson.LessonId + 1 : 1;
    
    const exercise = new Lesson({
      LessonId: newId,
      ...req.body
    });
    
    const savedExercise = await exercise.save();
    res.status(201).json(savedExercise);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/:id', adminAuth, async (req, res) => {
  try {
    const exercise = await Lesson.findOneAndUpdate(
      { LessonId: parseInt(req.params.id) },
      req.body,
      { new: true }
    );
    
    if (!exercise) {
      return res.status(404).json({ message: 'Exercise not found' });
    }
    
    res.json(exercise);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const exercise = await Lesson.findOneAndDelete({ 
      LessonId: parseInt(req.params.id) 
    });
    
    if (!exercise) {
      return res.status(404).json({ message: 'Exercise not found' });
    }
    
    res.json({ message: 'Exercise deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
