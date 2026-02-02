
const authService = require('../services/AuthService');
const { sendError, sendSuccess } = require('../utils/responseHelper');

class AuthController {
  constructor() {
    this.authService = authService;
    
    
    this.register = this.register.bind(this);
    this.login = this.login.bind(this);
    this.profile = this.profile.bind(this);
    this.updateProfile = this.updateProfile.bind(this);
    this.verify = this.verify.bind(this);
    this.googleAuth = this.googleAuth.bind(this);
  }

  
  async register(req, res) {
    try {
      const result = await this.authService.register(req.body);
      sendSuccess(res, result, 201);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async login(req, res) {
    try {
      const result = await this.authService.login(req.body);
      sendSuccess(res, result);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async profile(req, res) {
    try {
      const result = await this.authService.getProfile(req.user._id);
      sendSuccess(res, result);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  async updateProfile(req, res) {
    try {
      const result = await this.authService.updateProfile(req.user._id, req.body);
      sendSuccess(res, result);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  verify(req, res) {
    try {
      const result = this.authService.verifyToken(req.user);
      sendSuccess(res, result);
    } catch (error) {
      sendError(res, error);
    }
  }

  
  googleAuth(req, res, next) {
    
    next();
  }
}

module.exports = new AuthController();
