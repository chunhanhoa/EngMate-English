const testRepository = require('../repositories/TestRepository');


class TestService {
  constructor() {
    this.testRepository = testRepository;
  }


  async getAllTests({ category, level }) {
    const filter = {};
    if (category) filter.category = category;
    if (level) filter.level = level;

    return this.testRepository.findAllTests(filter);
  }


  async getTestForTaking(testId) {
    const test = await this.testRepository.findTestForTaking(testId);
    if (!test) {
      throw { statusCode: 404, message: 'Không tìm thấy bài test' };
    }

    return test;
  }

 
  async submitTest(userId, { testId, userAnswers, score, correctCount, timeTaken }) {
    const test = await this.testRepository.findById(testId);

    let userTestData;

    if (!test) {
      userTestData = {
        userId,
        testId,
        testTitle: `Test ${testId}`,
        testCategory: 'Grammar',
        testLevel: 'A1',
        score,
        correctCount,
        totalQuestions: userAnswers?.length || 10,
        timeTaken,
        userAnswers: userAnswers || [],
        completedAt: new Date()
      };
    } else {
      userTestData = {
        userId,
        testId,
        testTitle: test.title,
        testCategory: test.category,
        testLevel: test.level,
        score,
        correctCount,
        totalQuestions: test.questions.length,
        timeTaken,
        userAnswers,
        completedAt: new Date()
      };
    }

    const userTest = await this.testRepository.createUserTest(userTestData);

    return {
      message: 'Nộp bài thành công',
      result: userTest,
      redirectUrl: `/test/result.html?testId=${testId}`
    };
  }

 
  async syncProgress(userId, { testResults }) {
    let syncedCount = 0;
    let skippedCount = 0;

    for (const result of testResults) {
      try {
        const synced = await this.testRepository.syncUserTest(userId, result);
        if (synced) {
          syncedCount++;
        } else {
          skippedCount++;
        }
      } catch (e) {
        console.error('Sync item error:', e);
        skippedCount++;
      }
    }

    return {
      message: 'Sync thành công',
      synced: syncedCount,
      skipped: skippedCount,
      total: testResults.length
    };
  }


  async getUserCompletedTests(userId, { page = 1, limit = 50 }) {
    const result = await this.testRepository.findUserCompletedTests(
      userId,
      parseInt(page),
      parseInt(limit)
    );

    return {
      tests: result.data,
      pagination: result.pagination
    };
  }


  async getUserTestResult(userId, testId) {
    const userTest = await this.testRepository.findUserTestResult(userId, testId);
    if (!userTest) {
      throw { statusCode: 404, message: 'Không tìm thấy kết quả bài kiểm tra' };
    }

    return userTest;
  }


  async getUserStats(userId) {
    return this.testRepository.getUserStats(userId);
  }
}

module.exports = new TestService();
