const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  Id: { type: String, unique: true },
  UserId: { type: String, unique: true },
  googleId: { type: String, sparse: true },
  Username: { type: String, required: true, unique: true, trim: true },
  UserName: { type: String, required: true, trim: true },
  Email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  PasswordHash: { 
    type: String, 
    required: function() {
     
      return !this.googleId;
    }
  },
  FullName: { type: String, required: true },
  Avatar: { type: String, default: '/images/avatar/default.jpg' },
  Level: { type: String, enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], default: 'A1' },
  RegisterDate: { type: Date, default: Date.now },
  CreatedAt: { type: Date, default: Date.now },
  Points: { type: Number, default: 0 },
  Role: { type: String, enum: ['student', 'teacher', 'admin'], default: 'student' },
  Roles: [{ type: String, enum: ['student', 'teacher', 'admin'], default: 'student' }],
  Phone: { type: String },
  Address: { type: String },
  DateOfBirth: { type: Date },
  Gender: { type: String, enum: ['Nam', 'Nữ', 'Khác'] },
  Bio: { type: String },
  IsVerified: { type: Boolean, default: false },
  LastLogin: { type: Date },
  RefreshToken: { type: String },
  ResetPasswordToken: { type: String },
  ResetPasswordExpires: { type: Date }
});


userSchema.pre('save', async function(next) {
  
  if (!this.isModified('PasswordHash') || this.googleId) return next();
  
  try {
    
    if (this.PasswordHash && this.PasswordHash.startsWith('google-oauth-')) {
      return next();
    }
    
    const salt = await bcrypt.genSalt(12);
    this.PasswordHash = await bcrypt.hash(this.PasswordHash, salt);
    next();
  } catch (error) {
    next(error);
  }
});


userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    
    if (this.googleId || (this.PasswordHash && this.PasswordHash.startsWith('google-oauth-'))) {
      return false;
    }
    
    if (!this.PasswordHash) {
      return false;
    }
    
    return await bcrypt.compare(candidatePassword, this.PasswordHash);
  } catch (error) {
    throw error;
  }
};


userSchema.methods.isGoogleUser = function() {
  return !!this.googleId;
};
userSchema.statics.findByEmailOrUsername = function(identifier) {
  return this.findOne({
    $or: [
      { Email: identifier },
      { Username: identifier }
    ]
  });
};

module.exports = mongoose.model('User', userSchema, 'Users');
