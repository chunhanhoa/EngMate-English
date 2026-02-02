const BaseRepository = require('./BaseRepository');
const Test = require('../models/Test');
const UserTest = require('../models/UserTest');
const mongoose = require('mongoose');


class TestRepository extends BaseRepository {
  constructor() {
    super(Test);
    this.userTestModel = UserTest;
  }

 
  async findAllTests(filter = {}) {
    return this.findAll(filter, {
      select: '-questions.correctAnswer -questions.explanation',
      sort: { createdAt: -1 }
    });
  }


  async findTestForTaking(testId) {
    return this.model.findById(testId)
      .select('-questions.correctAnswer -questions.explanation');
  }


  async createUserTest(data) {
    const userTest = new this.userTestModel(data);
    return userTest.save();
  }

 
  async findUserCompletedTests(userId, page = 1, limit = 50) {
    const skip = (page - 1) * limit;
    
    const [tests, total] = await Promise.all([
      this.userTestModel.find({ userId })
        .sort({ completedAt: -1 })
        .skip(skip)
        .limit(limit),
      this.userTestModel.countDocuments({ userId })
    ]);
    
    return {
      data: tests,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }


  async findUserTestResult(userId, testId) {
    return this.userTestModel.findOne({ userId, testId })
      .sort({ completedAt: -1 });
  }


  async getUserStats(userId) {
    const objectId = new mongoose.Types.ObjectId(userId.toString());
    
    const stats = await this.userTestModel.aggregate([
      { $match: { userId: objectId } },
      {
        $group: {
          _id: null,
          totalTests: { $sum: 1 },
          averageScore: { $avg: '$score' },
          bestScore: { $max: '$score' },
          totalCorrect: { $sum: '$correctCount' },
          totalQuestions: { $sum: '$totalQuestions' }
        }
      }
    ]);
    
    const recentTests = await this.userTestModel.find({ userId })
      .sort({ completedAt: -1 })
      .limit(5);
    
    const categoryStats = await this.userTestModel.aggregate([
      { $match: { userId: objectId } },
      {
        $group: {
          _id: '$testCategory',
          count: { $sum: 1 },
          averageScore: { $avg: '$score' },
          bestScore: { $max: '$score' }
        }
      },
      { $sort: { count: -1 } }
    ]);
    
    return {
      ...(stats[0] || {
        totalTests: 0,
        averageScore: 0,
        bestScore: 0,
        totalCorrect: 0,
        totalQuestions: 0
      }),
      recentTests,
      categoryStats,
      totalCategories: categoryStats.length
    };
  }


  async hasUserTakenTest(userId, testId) {
    return this.userTestModel.exists({ userId, testId });
  }


  async syncUserTest(userId, testResult) {
    const existing = await this.userTestModel.findOne({
      userId,
      testId: testResult.testId,
      completedAt: new Date(testResult.completedAt)
    });
    
    if (existing) return null;
    
    return this.createUserTest({
      userId,
      ...testResult,
      completedAt: new Date(testResult.completedAt)
    });
  }
}

module.exports = new TestRepository();
