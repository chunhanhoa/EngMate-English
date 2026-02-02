const grammarService = require('../services/GrammarService');
const { sendError, sendSuccess } = require('../utils/responseHelper');

class GrammarController {
  constructor() {
    this.grammarService = grammarService;
    
    
    this.getAllGrammar = this.getAllGrammar.bind(this);
    this.getGrammarById = this.getGrammarById.bind(this);
    this.debug = this.debug.bind(this);
    this.getCategories = this.getCategories.bind(this);
    this.createGrammar = this.createGrammar.bind(this);
    this.updateGrammar = this.updateGrammar.bind(this);
    this.deleteGrammar = this.deleteGrammar.bind(this);
  }

  
  async getAllGrammar(req, res) {
    try {
      const grammar = await this.grammarService.getAllGrammar(req.query);
      res.header('Access-Control-Allow-Origin', '*');
      sendSuccess(res, grammar);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async getGrammarById(req, res) {
    try {
      const grammar = await this.grammarService.getGrammarById(req.params.id);
      res.header('Access-Control-Allow-Origin', '*');
      sendSuccess(res, grammar);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async debug(req, res) {
    try {
      const result = await this.grammarService.getDebugInfo();
      sendSuccess(res, result);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async getCategories(req, res) {
    try {
      const categories = await this.grammarService.getCategories();
      sendSuccess(res, categories);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async createGrammar(req, res) {
    try {
      const result = await this.grammarService.createGrammar(req.body);
      sendSuccess(res, result, 201);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async updateGrammar(req, res) {
    try {
      const result = await this.grammarService.updateGrammar(req.params.id, req.body);
      sendSuccess(res, result);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async deleteGrammar(req, res) {
    try {
      const result = await this.grammarService.deleteGrammar(req.params.id);
      sendSuccess(res, result);
    } catch (error) {
      sendError(res, error);
    }
  }
}

module.exports = new GrammarController();
