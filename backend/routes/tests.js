const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const {
  getAllTests,
  getTestForTaking,
  submitTest,
  syncProgress,
  getUserCompletedTests,
  getUserTestResult,
  getUserStats
} = require('../controllers/testsController');

router.get('/', getAllTests);
router.get('/:id/take', auth, getTestForTaking);
router.post('/submit', auth, submitTest);
router.post('/sync-progress', auth, syncProgress);
router.get('/user/completed', auth, getUserCompletedTests);
router.get('/user/result/:testId', auth, getUserTestResult);
router.get('/user/stats', auth, getUserStats);

module.exports = router;
