'use strict';

const Joi = require('joi');
const config = require('../config');

const id = Joi.number().integer().min(1);

const idParam = Joi.object({ id: id.required().label('azonosító') });

const pagination = Joi.object({
  cursor: Joi.string().max(200).allow('').empty('').label('kurzor'),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(config.pagination.maxLimit)
    .default(config.pagination.defaultLimit)
    .label('limit'),
});

/** Üres string -> null (multipart mezőknél gyakori). */
const optionalText = (max, label) =>
  Joi.string().trim().max(max).allow('', null).empty('').default(null).label(label);

module.exports = { Joi, id, idParam, pagination, optionalText };
