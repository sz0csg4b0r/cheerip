'use strict';

const { Op } = require('sequelize');
const { sequelize, Post, User } = require('../models');

const AUTHOR_INCLUDE = {
  model: User,
  as: 'author',
  attributes: ['id', 'username', 'displayName', 'avatarUrl'],
};

/** Post mezők + számlálók (+ repostedByMe, ha van bejelentkezett néző). */
function postAttributes(viewerId) {
  const attrs = [
    'id', 'authorId', 'type', 'text', 'imageUrl', 'createdAt', 'updatedAt', 'editedAt',
    [sequelize.literal('(SELECT COUNT(*) FROM `comments` AS c WHERE c.`postId` = `Post`.`id`)'), 'commentCount'],
    [sequelize.literal('(SELECT COUNT(*) FROM `reposts` AS r WHERE r.`postId` = `Post`.`id`)'), 'repostCount'],
  ];
  if (viewerId) {
    attrs.push([
      sequelize.literal(
        `EXISTS(SELECT 1 FROM \`reposts\` AS rm WHERE rm.\`postId\` = \`Post\`.\`id\` AND rm.\`userId\` = ${sequelize.escape(viewerId)})`
      ),
      'repostedByMe',
    ]);
  }
  return attrs;
}

/** Egy post szerzővel és számlálókkal (válaszhoz). */
function findDetailedById(id, { viewerId = null, transaction } = {}) {
  return Post.findByPk(id, {
    attributes: postAttributes(viewerId),
    include: [AUTHOR_INCLUDE],
    transaction,
  });
}

/** Több post egyszerre, id -> post Map formában. */
async function findDetailedByIds(ids, { viewerId = null } = {}) {
  if (ids.length === 0) return new Map();
  const posts = await Post.findAll({
    where: { id: { [Op.in]: ids } },
    attributes: postAttributes(viewerId),
    include: [AUTHOR_INCLUDE],
  });
  return new Map(posts.map((p) => [p.id, p]));
}

/** Nyers post (jogosultság-ellenőrzéshez), opcionálisan zárolva. */
function findById(id, { transaction, lock } = {}) {
  return Post.findByPk(id, { transaction, lock });
}

function create(data, { transaction } = {}) {
  return Post.create(data, { transaction });
}

function update(post, data, { transaction } = {}) {
  return post.update(data, { transaction });
}

function destroy(post, { transaction } = {}) {
  return post.destroy({ transaction });
}

function countByAuthor(authorId) {
  return Post.count({ where: { authorId } });
}

module.exports = {
  findDetailedById,
  findDetailedByIds,
  findById,
  create,
  update,
  destroy,
  countByAuthor,
};
