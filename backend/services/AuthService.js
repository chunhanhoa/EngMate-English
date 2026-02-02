const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/UserRepository');


class AuthService {
  constructor() {
    this.userRepository = userRepository;
  }

  
  validateEmail(email) {
    return /\S+@\S+\.\S+/.test(email);
  }


  validatePassword(password) {
    return password && password.length >= 6;
  }


  generateToken(user) {
    return jwt.sign(
      { id: user._id, email: user.Email, role: user.Role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
  }


  formatUserResponse(user) {
    return {
      id: user._id,
      username: user.Username,
      email: user.Email,
      fullName: user.FullName,
      role: user.Role,
      avatar: user.Avatar
    };
  }

 
  async register({ username, email, password, fullName }) {
    
    if (!username || username.length < 3) {
      throw { statusCode: 400, message: 'Username phải có ít nhất 3 ký tự' };
    }
    
    if (!this.validateEmail(email)) {
      throw { statusCode: 400, message: 'Email không hợp lệ' };
    }
    
    if (!this.validatePassword(password)) {
      throw { statusCode: 400, message: 'Password phải có ít nhất 6 ký tự' };
    }

    
    const existingUser = await this.userRepository.findByEmailOrUsername(email);
    if (existingUser) {
      throw { statusCode: 400, message: 'Email hoặc Username đã được sử dụng' };
    }

    
    const user = await this.userRepository.createUser({
      username,
      email,
      password,
      fullName
    });

    
    const token = this.generateToken(user);

    return {
      message: 'Đăng ký thành công',
      token,
      user: this.formatUserResponse(user)
    };
  }


  async login({ email, password }) {
    console.log(' Login attempt:', { email, passwordLength: password?.length });
    
    
    if (!this.validateEmail(email)) {
      console.log(' Invalid email format:', email);
      throw { statusCode: 400, message: 'Email không hợp lệ' };
    }
    
    if (!this.validatePassword(password)) {
      console.log(' Invalid password length');
      throw { statusCode: 400, message: 'Mật khẩu phải có ít nhất 6 ký tự' };
    }

    
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      console.log(' User not found with email:', email);
      throw { statusCode: 400, message: 'Email hoặc mật khẩu không đúng' };
    }

    console.log(' User found:', { 
      email: user.Email, 
      username: user.Username,
      hasPassword: !!user.PasswordHash,
      isGoogleUser: !!user.googleId 
    });

    
    if (user.googleId) {
      console.log(' User registered with Google, cannot login with password');
      throw { statusCode: 400, message: 'Tài khoản này đã đăng ký bằng Google. Vui lòng đăng nhập bằng Google.' };
    }

    
    const isMatch = await user.comparePassword(password);
    console.log(' Password match:', isMatch);
    
    if (!isMatch) {
      console.log(' Password does not match');
      throw { statusCode: 400, message: 'Email hoặc mật khẩu không đúng' };
    }

    
    const token = this.generateToken(user);

    console.log(' Login successful for:', user.Email);
    
    return {
      message: 'Đăng nhập thành công',
      token,
      user: this.formatUserResponse(user)
    };
  }


  async getProfile(userId) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw { statusCode: 404, message: 'Không tìm thấy người dùng' };
    }

    return {
      user: this.formatUserResponse(user)
    };
  }


  async updateProfile(userId, { fullName, username, avatar }) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw { statusCode: 404, message: 'Không tìm thấy người dùng' };
    }

    
    if (username && username !== user.Username) {
      const existingUser = await this.userRepository.findByUsername(username);
      if (existingUser) {
        throw { statusCode: 400, message: 'Username đã được sử dụng' };
      }
    }

    
    const updatedUser = await this.userRepository.updateProfile(userId, {
      username,
      fullName,
      avatar
    });

    return {
      message: 'Cập nhật hồ sơ thành công',
      user: this.formatUserResponse(updatedUser)
    };
  }

 
  verifyToken(user) {
    return {
      valid: true,
      user: this.formatUserResponse(user)
    };
  }
}

module.exports = new AuthService();
