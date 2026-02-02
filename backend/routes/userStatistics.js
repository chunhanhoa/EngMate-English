const express = require('express');
const router = express.Router();
const UserStatistics = require('../models/UserStatistics');
const { auth } = require('../middleware/auth');
router.get('/', auth, async (req, res) => {
  try {
    let stats = await UserStatistics.findOne({ userId: req.user.id });
    

    if (!stats) {
      stats = new UserStatistics({ userId: req.user.id });
      await stats.save();
    }
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/', auth, async (req, res) => {
  try {
    const updateData = req.body;
    
    const stats = await UserStatistics.findOneAndUpdate(
      { userId: req.user.id },
      updateData,
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    );
    
    res.json(stats);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.post('/achievement', auth, async (req, res) => {
  try {
    const { achievementId, achievementName } = req.body;
    
    const stats = await UserStatistics.findOneAndUpdate(
      { userId: req.user.id },
      {
        $push: {
          achievements: {
            achievementId,
            achievementName,
            unlockedAt: Date.now()
          }
        }
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    );
    
    res.json(stats);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.post('/study-time', auth, async (req, res) => {
  try {
    const { minutes } = req.body;
    
    const stats = await UserStatistics.findOneAndUpdate(
      { userId: req.user.id },
      {
        $inc: { totalStudyTime: minutes },
        lastStudyDate: Date.now()
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    );
    
    res.json(stats);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
