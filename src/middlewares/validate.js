'use strict';

const AppError = require('../utils/AppError');

/** Magyar hibaüzenetek a leggyakoribb Joi szabályokhoz. */
const MESSAGES = {
  'any.required': 'A(z) {{#label}} mező kötelező.',
  'any.only': 'A(z) {{#label}} értéke nem megengedett.',
  'any.invalid': 'A(z) {{#label}} értéke nem megengedett.',
  'string.base': 'A(z) {{#label}} szöveg kell legyen.',
  'string.empty': 'A(z) {{#label}} nem lehet üres.',
  'string.min': 'A(z) {{#label}} legalább {{#limit}} karakter legyen.',
  'string.max': 'A(z) {{#label}} legfeljebb {{#limit}} karakter lehet.',
  'string.email': 'Érvénytelen e-mail cím.',
  'string.uri': 'Érvénytelen URL.',
  'string.pattern.base': 'A(z) {{#label}} formátuma nem megfelelő.',
  'number.base': 'A(z) {{#label}} szám kell legyen.',
  'number.integer': 'A(z) {{#label}} egész szám kell legyen.',
  'number.min': 'A(z) {{#label}} legalább {{#limit}} legyen.',
  'number.max': 'A(z) {{#label}} legfeljebb {{#limit}} lehet.',
  'array.base': 'A(z) {{#label}} lista kell legyen.',
  'object.unknown': 'Ismeretlen mező: {{#label}}.',
};

// A mezők magyar nevét a validators/*.js sémák .label() hívása adja.

/** "A(z) szöveg" -> "A szöveg", "A(z) e-mail" -> "Az e-mail" */
function fixArticle(message) {
  return message.replace(/A\(z\) (\S)/g, (m, ch) =>
    /[aáeéiíoóöőuúüű]/i.test(ch) ? `Az ${ch}` : `A ${ch}`
  );
}

function toDetail(d) {
  const field = d.path.join('.') || d.context?.key;
  const detail = { field, rule: d.type.split('.').pop() };
  if (d.context && d.context.limit !== undefined) detail.limit = d.context.limit;
  return detail;
}

/**
 * validate({ params, query, body }) – Joi sémák alapján ellenőriz.
 * Az átalakított (konvertált, ismeretlen mezőktől megtisztított) értékek
 * a req.validated objektumba kerülnek.
 */
function validate(schemas) {
  return (req, res, next) => {
    req.validated = req.validated || {};
    const allDetails = [];
    let firstMessage = null;

    for (const part of ['params', 'query', 'body']) {
      const schema = schemas[part];
      if (!schema) continue;
      const { value, error } = schema.validate(req[part] ?? {}, {
        abortEarly: false,
        convert: true,
        stripUnknown: true,
        messages: MESSAGES,
        errors: { wrap: { label: false } },
      });
      if (error) {
        for (const d of error.details) {
          if (!firstMessage) firstMessage = fixArticle(d.message);
          allDetails.push(toDetail(d));
        }
      } else {
        req.validated[part] = value;
      }
    }

    if (allDetails.length > 0) {
      return next(AppError.badRequest(firstMessage, allDetails));
    }
    next();
  };
}

module.exports = validate;
