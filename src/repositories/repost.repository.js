'use strict';

const { Op } = require('sequelize');
const { Repost, User } = require('../models');

function find(postId, userId, { transaction } = {}) {
  return Repost.findOne({ where: { postId, userId }, transaction });
}

function create(data, { transaction } = {}) {
  return Repost.create(data, { transaction });
}

function destroy(repost, { transaction } = {}) {
  return repost.destroy({ transaction });
}

function destroyByPost(postId, { transaction } = {}) {
  return Repost.destroy({ where: { postId }, transaction });
}

/** Repostoló userek (feed elemek repostedBy mezőjéhez), id -> user Map. */
async function findUsersByIds(ids) {
  if (ids.length === 0) return new Map();
  const users = await User.findAll({
    where: { id: { [Op.in]: ids } },
    attributes: ['id', 'username', 'displayName', 'avatarUrl'],
  });
  return new Map(users.map((u) => [u.id, u]));
}

module.exports = { find, create, destroy, destroyByPost, findUsersByIds };
