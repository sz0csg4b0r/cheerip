'use strict';

const dictionaryService = require('../services/dictionary.service');
const { dictionaryItemDto } = require('../utils/dto');

async function list(req, res) {
  const items = await dictionaryService.list(req.validated.params.type, req.validated.query);
  res.json({ items: items.map(dictionaryItemDto) });
}

module.exports = { list };
