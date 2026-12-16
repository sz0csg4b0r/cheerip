'use strict';

const AppError = require('../utils/AppError');
const userRepository = require('../repositories/user.repository');
const followRepository = require('../repositories/follow.repository');

async function follow(viewer, targetId) {
  if (viewer.id === targetId) throw AppError.conflict('Saját magadat nem követheted.');
  const target = await userRepository.findById(targetId);
  if (!target) throw AppError.notFound('Nincs ilyen felhasználó.');
  if (await followRepository.exists(viewer.id, targetId)) {
    throw AppError.conflict('Már követed ezt a felhasználót.');
  }
  return followRepository.create(viewer.id, targetId);
}

async function unfollow(viewer, targetId) {
  const existing = await followRepository.find(viewer.id, targetId);
  if (!existing) throw AppError.notFound('Nem követed ezt a felhasználót.');
  await followRepository.destroy(existing);
}

module.exports = { follow, unfollow };
