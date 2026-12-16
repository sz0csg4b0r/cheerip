'use strict';

const { Op } = require('sequelize');
const { Comment, User } = require('../models');

const AUTHOR_INCLUDE = {
  model: User,
  as: 'author',
  attributes: ['id', 'username', 'displayName', 'avatarUrl'],
};

/** Kommentek időrendben NÖVEKVŐ sorrendben; a kurzor után következők (limit+1). */
function listByPost(postId, { cursor, limit }) {
  const where = { postId };
  if (cursor) {
    where[Op.or] = [
      { createdAt: { [Op.gt]: cursor.time } },
      { createdAt: cursor.time, id: { [Op.gt]: cursor.id } },
    ];
  }
  return Comment.findAll({
    where,
    include: [AUTHOR_INCLUDE],
    order: [['createdAt', 'ASC'], ['id', 'ASC']],
    limit: limit + 1,
  });
}

function findById(id, { transaction } = {}) {
  return Comment.findByPk(id, { transaction });
}

function findDetailedById(id) {
  return Comment.findByPk(id, { include: [AUTHOR_INCLUDE] });
}

function create(data, { transaction } = {}) {
  return Comment.create(data, { transaction });
}

function destroy(comment, { transaction } = {}) {
  return comment.destroy({ transaction });
}

function destroyByPost(postId, { transaction } = {}) {
  return Comment.destroy({ where: { postId }, transaction });
}

module.exports = { listByPost, findById, findDetailedById, create, destroy, destroyByPost };
