const testService = require('../services/TestService');
const { sendError, sendSuccess } = require('../utils/responseHelper');

class TestsController {
  constructor() {
    this.testService = testService;
    
    
    this.getAllTests = this.getAllTests.bind(this);
    this.getTestForTaking = this.getTestForTaking.bind(this);
    this.submitTest = this.submitTest.bind(this);
    this.syncProgress = this.syncProgress.bind(this);
    this.getUserCompletedTests = this.getUserCompletedTests.bind(this);
    this.getUserTestResult = this.getUserTestResult.bind(this);
    this.getUserStats = this.getUserStats.bind(this);
  }

  
  async getAllTests(req, res) {
    try {
      const tests = await this.testService.getAllTests(req.query);
      res.header('Access-Control-Allow-Origin', '*');
      sendSuccess(res, tests);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async getTestForTaking(req, res) {
    try {
      const test = await this.testService.getTestForTaking(req.params.id);
      res.header('Access-Control-Allow-Origin', '*');
      sendSuccess(res, test);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async submitTest(req, res) {
    try {
      const result = await this.testService.submitTest(req.user._id, req.body);
      sendSuccess(res, result, 201);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async syncProgress(req, res) {
    try {
      const result = await this.testService.syncProgress(req.user._id, req.body);
      sendSuccess(res, result);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async getUserCompletedTests(req, res) {
    try {
      const result = await this.testService.getUserCompletedTests(req.user._id, req.query);
      res.header('Access-Control-Allow-Origin', '*');
      sendSuccess(res, result);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async getUserTestResult(req, res) {
    try {
      const userTest = await this.testService.getUserTestResult(req.user._id, req.params.testId);
      res.header('Access-Control-Allow-Origin', '*');
      sendSuccess(res, userTest);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async getUserStats(req, res) {
    try {
      const stats = await this.testService.getUserStats(req.user._id);
      sendSuccess(res, stats);
    } catch (error) {
      sendError(res, error);
    }
  }
}

module.exports = new TestsController();
