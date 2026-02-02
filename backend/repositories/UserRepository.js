const BaseRepository = require('./BaseRepository');
const User = require('../models/User');


class UserRepository extends BaseRepository {
  constructor() {
    super(User);
  }


  async findByEmail(email) {
    return this.findOne({ Email: email });
  }


  async findByUsername(username) {
    return this.findOne({ Username: username });
  }


  async findByEmailOrUsername(identifier) {
    return this.findOne({
      $or: [
        { Email: identifier },
        { Username: identifier }
      ]
    });
  }


  async createUser(userData) {
    const user = new this.model({
      Id: Date.now().toString(),
      UserId: Date.now().toString(),
      Username: userData.username,
      UserName: userData.username,
      Email: userData.email,
      PasswordHash: userData.password,
      FullName: userData.fullName || userData.username,
      Role: userData.role || 'student',
      Roles: userData.roles || ['student']
    });
    
    return user.save();
  }


  async updateProfile(userId, data) {
    const updateData = {};
    
    if (data.username) {
      updateData.Username = data.username;
      updateData.UserName = data.username;
    }
    if (data.fullName) updateData.FullName = data.fullName;
    if (data.avatar) updateData.Avatar = data.avatar;
    
    return this.update(userId, updateData);
  }


  async updateLastLogin(userId) {
    return this.update(userId, { LastLogin: new Date() });
  }


  async emailExists(email) {
    return this.exists({ Email: email });
  }


  async usernameExists(username) {
    return this.exists({ Username: username });
  }


  async findByGoogleId(googleId) {
    return this.findOne({ googleId });
  }
}

module.exports = new UserRepository();
