const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');


if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "/api/auth/google/callback", 
    scope: ['profile', 'email'],
    proxy: true
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      console.log(' Google OAuth profile:', {
        id: profile.id,
        email: profile.emails[0].value,
        name: profile.displayName
      });

   
      let user = await User.findOne({ 
        $or: [
          { googleId: profile.id },
          { Email: profile.emails[0].value }
        ]
      });

      if (user) {
        
        let needsUpdate = false;
        
        if (!user.googleId) {
          user.googleId = profile.id;
          needsUpdate = true;
        }
        
        
        const validRoles = ['student', 'teacher', 'admin'];
        const validLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
        
        if (!validRoles.includes(user.Role)) {
          user.Role = 'student';
          needsUpdate = true;
        }
        
        if (!user.Level || !validLevels.includes(user.Level)) {
          user.Level = 'A1';
          needsUpdate = true;
        }
        
        if (!user.Roles || user.Roles.length === 0 || !validRoles.includes(user.Roles[0])) {
          user.Roles = ['student'];
          needsUpdate = true;
        }
        
        if (needsUpdate) {
          await user.save();
          console.log(' Updated existing user with valid enum values:', user.Email);
        } else {
          console.log(' Existing user found:', user.Email);
        }
        
        return done(null, user);
      }

     
      const baseUsername = profile.displayName
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '_')
        .replace(/_+/g, '_')
        .substring(0, 20);
      
      let username = baseUsername;
      let counter = 1;
      while (await User.findOne({ Username: username })) {
        username = `${baseUsername}_${counter}`;
        counter++;
      }

    
      user = new User({
        Id: Date.now().toString(),
        UserId: Date.now().toString(),
        googleId: profile.id,
        Username: username,
        UserName: profile.displayName,
        Email: profile.emails[0].value,
        PasswordHash: `google-oauth-${profile.id}`, 
        FullName: profile.displayName,
        Avatar: profile.photos[0]?.value || '/images/avatar/default.jpg',
        Role: 'student',
        Roles: ['student'],
        Level: 'A1', 
        IsVerified: true, 
        LastLogin: new Date()
      });

      await user.save();
      console.log(' New Google user created:', user.Email);
      
      return done(null, user);

    } catch (error) {
      console.error(' Google OAuth error:', error);
      return done(error, null);
    }
  }));
} else {
  console.log(' Google OAuth not configured - missing credentials');
}


passport.serializeUser((user, done) => {
  done(null, user._id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

module.exports = passport;
