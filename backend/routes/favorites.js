const express = require('express');
const router = express.Router();
const Favorite = require('../models/Favorite');
const { auth } = require('../middleware/auth');
router.get('/', auth, async (req, res) => {
  try {
    const favorites = await Favorite.find({ userId: req.user.id })
      .sort({ createdAt: -1 });
    res.json(favorites);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:type', auth, async (req, res) => {
  try {
    const favorites = await Favorite.find({ 
      userId: req.user.id,
      itemType: req.params.type 
    }).sort({ createdAt: -1 });
    res.json(favorites);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { itemType, itemId, itemTitle } = req.body;
    
    const favorite = new Favorite({
      userId: req.user.id,
      itemType,
      itemId,
      itemTitle
    });
    
    const savedFavorite = await favorite.save();
    res.status(201).json(savedFavorite);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Item already in favorites' });
    }
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const favorite = await Favorite.findOneAndDelete({ 
      _id: req.params.id,
      userId: req.user.id 
    });
    
    if (!favorite) {
      return res.status(404).json({ message: 'Favorite not found' });
    }
    
    res.json({ message: 'Removed from favorites' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
