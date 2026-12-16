'use strict';

const { Follow } = require('../models');

async function exists(followerId, followeeId) {
  if (!followerId || !followeeId) return false;
  const row = await Follow.findOne({ where: { followerId, followeeId }, attributes: ['followerId'] });
  return Boolean(row);
}

function find(followerId, followeeId) {
  return Follow.findOne({ where: { followerId, followeeId } });
}

function create(followerId, followeeId) {
  return Follow.create({ followerId, followeeId });
}

function destroy(follow) {
  return follow.destroy();
}

function countFollowers(userId) {
  return Follow.count({ where: { followeeId: userId } });
}

function countFollowing(userId) {
  return Follow.count({ where: { followerId: userId } });
}

module.exports = { exists, find, create, destroy, countFollowers, countFollowing };
