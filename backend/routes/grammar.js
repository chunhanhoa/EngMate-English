const express = require('express');
const router = express.Router();
const { auth, adminAuth } = require('../middleware/auth');
const {
  getAllGrammar,
  getGrammarById,
  debug,
  getCategories,
  createGrammar,
  updateGrammar,
  deleteGrammar
} = require('../controllers/grammarController');

router.get('/', getAllGrammar);
router.get('/debug', debug);
router.get('/categories', getCategories);
router.get('/:id', getGrammarById);
router.post('/', adminAuth, createGrammar);
router.put('/:id', adminAuth, updateGrammar);
router.delete('/:id', adminAuth, deleteGrammar);

module.exports = router;
