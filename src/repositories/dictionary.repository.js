'use strict';

const { Op } = require('sequelize');
const { City, School, Company, Interest } = require('../models');

const MODELS = {
  cities: { model: City, attributes: ['id', 'name'] },
  schools: { model: School, attributes: ['id', 'name', 'cityId'] },
  companies: { model: Company, attributes: ['id', 'name'] },
  interests: { model: Interest, attributes: ['id', 'name'] },
};

function list(type, { q, limit }) {
  const { model, attributes } = MODELS[type];
  const where = {};
  if (q) where.name = { [Op.like]: `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%` };
  return model.findAll({ where, attributes, order: [['name', 'ASC']], limit });
}

async function countExisting(type, ids) {
  if (!ids.length) return 0;
  return MODELS[type].model.count({ where: { id: { [Op.in]: ids } } });
}

module.exports = { list, countExisting };
