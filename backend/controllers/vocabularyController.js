const vocabularyService = require('../services/VocabularyService');
const { sendError, sendSuccess } = require('../utils/responseHelper');

class VocabularyController {
  constructor() {
    this.vocabularyService = vocabularyService;
    
    
    this.getTopics = this.getTopics.bind(this);
    this.getTopicById = this.getTopicById.bind(this);
    this.getVocabularyById = this.getVocabularyById.bind(this);
    this.toggleFavorite = this.toggleFavorite.bind(this);
    this.getAllVocabularies = this.getAllVocabularies.bind(this);
    this.debug = this.debug.bind(this);
    this.createWord = this.createWord.bind(this);
    this.updateWord = this.updateWord.bind(this);
    this.deleteWord = this.deleteWord.bind(this);
  }

  
  async getTopics(req, res) {
    try {
      const topics = await this.vocabularyService.getTopics();
      sendSuccess(res, topics);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async getTopicById(req, res) {
    try {
      const topicId = parseInt(req.params.id);
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 50;

      const result = await this.vocabularyService.getTopicWithWords(topicId, page, limit);
      sendSuccess(res, result);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async getVocabularyById(req, res) {
    try {
      const vocabularyId = parseInt(req.params.id);
      const result = await this.vocabularyService.getWordDetails(vocabularyId);
      sendSuccess(res, result);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async toggleFavorite(req, res) {
    try {
      const vocabularyId = parseInt(req.params.id);
      const result = await this.vocabularyService.toggleFavorite(vocabularyId);
      sendSuccess(res, result);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async getAllVocabularies(req, res) {
    try {
      const result = await this.vocabularyService.searchVocabularies(req.query);
      sendSuccess(res, result);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async debug(req, res) {
    try {
      const result = await this.vocabularyService.getDebugInfo();
      sendSuccess(res, result);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async createWord(req, res) {
    try {
      console.log('Received payload:', req.body);
      const result = await this.vocabularyService.createWord(req.body);
      sendSuccess(res, result, 201);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async updateWord(req, res) {
    try {
      const result = await this.vocabularyService.updateWord(req.params.id, req.body);
      sendSuccess(res, result);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async deleteWord(req, res) {
    try {
      const result = await this.vocabularyService.deleteWord(req.params.id);
      sendSuccess(res, result);
    } catch (error) {
      sendError(res, error);
    }
  }
}

module.exports = new VocabularyController();
