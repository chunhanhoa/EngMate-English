const express = require('express');
const { auth } = require('../middleware/auth');
const {
  register,
  login,
  profile,
  updateProfile,
  verify,
  googleAuth
} = require('../controllers/authController');
const passport = require('passport');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/profile', auth, profile);
router.put('/profile', auth, updateProfile);
router.get('/verify', auth, verify);


if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    router.get('/google', passport.authenticate('google', {
        scope: ['profile', 'email']
    }));

    router.get('/google/callback', 
        passport.authenticate('google', { 
            failureRedirect: '/account/login.html?error=google_failed' 
        }),
        (req, res) => {
            try {
                const jwt = require('jsonwebtoken');
                console.log(' Google OAuth callback successful for user:', req.user.Email);
                
                req.user.LastLogin = new Date();
                req.user.save().catch(err => console.error('Error updating LastLogin:', err));
                
                const token = jwt.sign(
                    { id: req.user._id, email: req.user.Email, role: req.user.Role },
                    process.env.JWT_SECRET,
                    { expiresIn: '7d' }
                );
                
                res.redirect(`/auth/google/success.html?token=${token}`);
            } catch (error) {
                console.error(' Error in Google OAuth callback:', error);
                res.redirect('/account/login.html?error=google_callback_failed');
            }
        }
    );

    router.get('/google/success', (req, res) => {
        const path = require('path');
        res.sendFile(path.join(__dirname, '../../public/frontend/auth/google/success.html'));
    });
} else {
    router.get('/google', (req, res) => res.redirect('/account/login.html?error=google_not_configured'));
    router.get('/google/callback', (req, res) => res.redirect('/account/login.html?error=google_not_configured'));
    router.get('/google/success', (req, res) => res.redirect('/account/login.html?error=google_not_configured'));
}

router.get('/test', (req, res) => {
    res.json({ message: 'Auth routes working', timestamp: new Date().toISOString() });
});

module.exports = router;
