const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ message: 'Không có token, truy cập bị từ chối' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('-PasswordHash');
        
        if (!user) {
            return res.status(401).json({ message: 'Token không hợp lệ' });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        res.status(401).json({ message: 'Token không hợp lệ' });
    }
};

const adminAuth = async (req, res, next) => {
    try {
        await auth(req, res, () => {
            if (req.user.Role !== 'admin') {
                return res.status(403).json({ message: 'Không có quyền admin' });
            }
            next();
        });
    } catch (error) {
        res.status(403).json({ message: 'Không có quyền admin' });
    }
};

module.exports = { auth, adminAuth };
