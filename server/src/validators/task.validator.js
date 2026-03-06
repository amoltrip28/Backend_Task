const Joi = require('joi');

const createTaskSchema = Joi.object({
    title: Joi.string().min(3).max(100).required().messages({
        'string.min': 'Title must be at least 3 characters',
        'any.required': 'Title is required',
    }),
    description: Joi.string().max(1000).allow('').default(''),
    status: Joi.string().valid('todo', 'in-progress', 'done').default('todo'),
    priority: Joi.string().valid('low', 'medium', 'high').default('medium'),
    dueDate: Joi.date().allow(null).default(null),
    assignedTo: Joi.string().hex().length(24).allow(null).default(null),
});

const updateTaskSchema = Joi.object({
    title: Joi.string().min(3).max(100),
    description: Joi.string().max(1000).allow(''),
    status: Joi.string().valid('todo', 'in-progress', 'done'),
    priority: Joi.string().valid('low', 'medium', 'high'),
    dueDate: Joi.date().allow(null),
    assignedTo: Joi.string().hex().length(24).allow(null),
});

const validate = (schema) => (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        return res.status(400).json({
            success: false,
            message: 'Validation error',
            errors: error.details.map((d) => d.message),
        });
    }
    next();
};

module.exports = { createTaskSchema, updateTaskSchema, validate };
