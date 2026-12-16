'use strict';

const { Joi } = require('./common');

const register = {
  body: Joi.object({
    username: Joi.string()
      .trim()
      .pattern(/^[a-zA-Z0-9_.]+$/)
      .min(3)
      .max(30)
      .required()
      .label('felhasználónév')
      .messages({ 'string.pattern.base': 'A felhasználónév csak betűt, számot, pontot és aláhúzást tartalmazhat.' }),
    displayName: Joi.string().trim().min(1).max(50).required().label('megjelenített név'),
    email: Joi.string().trim().lowercase().email({ tlds: { allow: false } }).max(120).required().label('e-mail'),
    password: Joi.string().min(8).max(100).required().label('jelszó'),
  }),
};

const login = {
  body: Joi.object({
    email: Joi.string().trim().lowercase().email({ tlds: { allow: false } }).required().label('e-mail'),
    password: Joi.string().required().label('jelszó'),
  }),
};

module.exports = { register, login };
