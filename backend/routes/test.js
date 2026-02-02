const express = require('express');
const Test = require('../models/Test');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { category, level } = req.query;
    const filter = {};
    
    if (category) filter.category = category;
    if (level) filter.level = level;

    const tests = await Test.find(filter)
      .select('-questions.correctAnswer -questions.explanation')
      .sort({ createdAt: -1 });
      
    res.json(tests);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
});

router.get('/:id/take', auth, async (req, res) => {
  try {
    const test = await Test.findById(req.params.id)
      .select('-questions.correctAnswer -questions.explanation');
      
    if (!test) {
      return res.status(404).json({ message: 'Không tìm thấy bài test' });
    }
    
    res.json(test);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
});

router.post('/:id/submit', auth, async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);
    const { answers } = req.body;
    
    if (!test) {
      return res.status(404).json({ message: 'Không tìm thấy bài test' });
    }
    
    let correctAnswers = 0;
    const results = test.questions.map((question, index) => {
      const userAnswer = answers[index];
      const isCorrect = userAnswer === question.correctAnswer;
      
      if (isCorrect) correctAnswers++;
      
      return {
        question: question.question,
        userAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        explanation: question.explanation
      };
    });
    
    const score = Math.round((correctAnswers / test.questions.length) * 100);
    
    res.json({
      score,
      correctAnswers,
      totalQuestions: test.questions.length,
      results
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
});

router.post('/', adminAuth, async (req, res) => {
  try {
    const test = new Test(req.body);
    await test.save();
    res.status(201).json({ message: 'Thêm bài test thành công', test });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
});

router.put('/:id', adminAuth, async (req, res) => {
  try {
    const test = await Test.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    
    if (!test) {
      return res.status(404).json({ message: 'Không tìm thấy bài test' });
    }
    
    res.json({ message: 'Cập nhật bài test thành công', test });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
});

router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const test = await Test.findByIdAndDelete(req.params.id);
    
    if (!test) {
      return res.status(404).json({ message: 'Không tìm thấy bài test' });
    }
    
    res.json({ message: 'Xóa bài test thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
});

module.exports = router;
