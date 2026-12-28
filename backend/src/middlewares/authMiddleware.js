// middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');
const asyncHandler = require('./asyncHandler');
const User = require('../models/User');

const extractCookieToken = (cookieHeader = '') => {
    const parts = String(cookieHeader).split(';');
    for (const part of parts) {
        const [k, ...rest] = part.trim().split('=');
        if (k === 'token') return decodeURIComponent(rest.join('='));
    }
    return '';
};

// Ye humara "Bouncer" function hai
const protect = asyncHandler(async (req, res, next) => {
    let token = '';

    // 1. Check Authorization: Bearer <token> or HttpOnly cookie
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.headers.cookie) {
        token = extractCookieToken(req.headers.cookie);
    }

    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const userId = decoded.id || decoded.userId;

            req.user = await User.findById(userId).select('-githubAccessToken');
            if (!req.user) {
                console.warn(`[AUTH] User not found for ID: ${decoded.id}`);
                res.status(401);
                throw new Error('Not authorized, user not found');
            }
            next();
        } catch (error) {
            console.error(`[AUTH] Token Verification Failed: ${error.message}`);
            res.status(401);
            throw new Error('Not authorized, token failed');
        }
    } else {
        console.warn('[AUTH] No Bearer token found in request headers');
        res.status(401);
        throw new Error('Not authorized, no token provided');
    }
});

module.exports = { protect };