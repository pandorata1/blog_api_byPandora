const Joi = require('joi');

const registerValidation = (data) => {
    const schema = Joi.object({
        username: Joi.string().min(3).required().messages({
            'string.min': 'Username must be at least 3 characters',
            'any.required': 'Username is required'
        }),
        email: Joi.string().email().required().messages({
            'string.email': 'Invalid email format',
            'any.required': 'Email is required'
        }),
        password: Joi.string().min(6).required().messages({
            'string.min': 'Password must be at least 6 characters',
            'any.required': 'Password is required'
        }),
        role: Joi.string().valid('user', 'admin')
    });
    return schema.validate(data, { abortEarly: false });
};

const loginValidation = (data) => {
    const schema = Joi.object({
        email: Joi.string().email().required().messages({
            'string.email': 'Invalid email format',
            'any.required': 'Email is required'
        }),
        password: Joi.string().required().messages({
            'any.required': 'Password is required'
        })
    });
    return schema.validate(data, { abortEarly: false });
};

const postValidation = (data) => {
    const schema = Joi.object({
        title: Joi.string().max(100).required().messages({
            'string.max': 'Title cannot exceed 100 characters',
            'any.required': 'Title is required'
        }),
        content: Joi.string().required().messages({
            'any.required': 'Content is required'
        }),
        tags: Joi.alternatives().try(
            Joi.array().items(Joi.string()),
            Joi.string().allow('')
        )
    });
    return schema.validate(data, { abortEarly: false });
};

module.exports = {
    registerValidation,
    loginValidation,
    postValidation
};
