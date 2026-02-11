const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'your_fallback_secret_for_demo';

const auth = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            // Fallback for demo ID header - we can remove this later once full JWT is confirmed
            const userId = req.header('x-user-id');
            if (userId) {
                const user = await User.findById(userId);
                if (user) {
                    req.user = user;
                    req.token = null;
                    return next();
                }
            }
            throw new Error();
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findOne({ _id: decoded.userId });

        if (!user) {
            throw new Error();
        }

        req.token = token;
        req.user = user;
        req.userId = user._id; // Add this for compatibility with existing routes
        next();
    } catch (e) {
        res.status(401).send({ error: 'Please authenticate.' });
    }
};

module.exports = auth;
