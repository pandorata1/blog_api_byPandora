const authService = require('../services/auth.service');
const jwt = require('jsonwebtoken');

// Helper to get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
    // Create token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });

    res.status(statusCode).json({
        success: true,
        token
    });
};

exports.register = async (req, res, next) => {
    try {
        const user = await authService.registerUser(req.body);
        sendTokenResponse(user, 201, res);
    } catch (error) {
        next(error);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ error: 'Please provide an email and password' });
        }

        const user = await authService.loginUser(email, password);
        sendTokenResponse(user, 200, res);
    } catch (error) {
        next(error);
    }
};
