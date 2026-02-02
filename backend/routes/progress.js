const express = require('express');
const router = express.Router();
const Progress = require('../models/Progress');
const { auth } = require('../middleware/auth');
router.get('/', auth, async (req, res) => {
  try {
    const { itemType } = req.query;
    const query = { userId: req.user.id };
    
    if (itemType) {
      query.itemType = itemType;
    }
    
    const progress = await Progress.find(query)
      .sort({ lastAccessed: -1 });
    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:itemType/:itemId', auth, async (req, res) => {
  try {
    const progress = await Progress.findOne({
      userId: req.user.id,
      itemType: req.params.itemType,
      itemId: req.params.itemId
    });
    
    if (!progress) {
      return res.status(404).json({ message: 'Progress not found' });
    }
    
    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { itemType, itemId, progressPercentage, status } = req.body;
    
    const updateData = {
      progressPercentage,
      status,
      lastAccessed: Date.now()
    };
    
    if (status === 'completed') {
      updateData.completedAt = Date.now();
    }
    
    const progress = await Progress.findOneAndUpdate(
      {
        userId: req.user.id,
        itemType,
        itemId
      },
      updateData,
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    );
    
    res.json(progress);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const progress = await Progress.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });
    
    if (!progress) {
      return res.status(404).json({ message: 'Progress not found' });
    }
    
    res.json({ message: 'Progress deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
