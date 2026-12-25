const Joi = require("joi");

const validators = {
  registerSchema: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    name: Joi.string().required(),
  }),

  loginSchema: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  chatSchema: Joi.object({
    message: Joi.string().required(),
    userId: Joi.string().optional(), // ✅ Only message required now
  }),

  callSchema: Joi.object({
    phoneNumber: Joi.string().required(),
    leadId: Joi.string().required(),
  }),

  leadSchema: Joi.object({
    name: Joi.string().required(),
    email: Joi.string().email().required(),
    phoneNumber: Joi.string().required(),
    budget: Joi.number().optional(),
    location: Joi.string().optional(),
    timeline: Joi.string().optional(),
  }),
};

module.exports = { validators };
