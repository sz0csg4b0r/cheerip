'use strict';

const dictionaryRepository = require('../repositories/dictionary.repository');

/** Törzslisták: cities, schools, companies, interests (opcionális névszűréssel). */
function list(type, { q, limit }) {
  return dictionaryRepository.list(type, { q, limit });
}

module.exports = { list };
