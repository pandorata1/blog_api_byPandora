const User = require('../models/User');
const { registerValidation, loginValidation } = require('../utils/validation');

exports.registerUser = async (userData) => {
    // Validate request data
    const { error } = registerValidation(userData);
    if (error) {
        const err = new Error('Validation Error');
        err.isJoi = true;
        err.details = error.details;
        throw err;
    }

    const { username, email, password, role } = userData;

    // Call DB Model
    const user = await User.create({
        username,
        email,
        password,
        role
    });

    return user;
};

exports.loginUser = async (email, password) => {
    // Validate request data
    const { error } = loginValidation({ email, password });
    if (error) {
        const err = new Error('Validation Error');
        err.isJoi = true;
        err.details = error.details;
        throw err;
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
        const err = new Error('Invalid credentials');
        err.statusCode = 401;
        throw err;
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
        const err = new Error('Invalid credentials');
        err.statusCode = 401;
        throw err;
    }

    return user;
};
