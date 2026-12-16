'use strict';

const AppError = require('../utils/AppError');
const { runInTransaction } = require('../repositories/transaction');
const userRepository = require('../repositories/user.repository');
const followRepository = require('../repositories/follow.repository');
const postRepository = require('../repositories/post.repository');
const dictionaryRepository = require('../repositories/dictionary.repository');

/** Adatlap (isFollowing mezővel). Vendég is megnézheti. */
async function getProfile(viewer, username) {
  const user = await userRepository.findProfileByUsername(username);
  if (!user) throw AppError.notFound('Nincs ilyen felhasználó.');

  const isMe = viewer?.id === user.id;
  const [followerCount, followingCount, postCount, isFollowing] = await Promise.all([
    followRepository.countFollowers(user.id),
    followRepository.countFollowing(user.id),
    postRepository.countByAuthor(user.id),
    viewer && !isMe ? followRepository.exists(viewer.id, user.id) : false,
  ]);

  return { user, extra: { followerCount, followingCount, postCount, isFollowing, isMe } };
}

/** Ismerőskeresés. */
function search(viewer, filters) {
  return userRepository.search({ viewerId: viewer.id, ...filters });
}

/** Kiegészítés a tervhez: saját profil szerkesztése. */
async function updateMe(viewer, { interestIds, cityId, ...fields }) {
  if (cityId && (await dictionaryRepository.countExisting('cities', [cityId])) !== 1) {
    throw AppError.badRequest('Nincs ilyen város.', [{ field: 'cityId', rule: 'exists' }]);
  }
  if ((await dictionaryRepository.countExisting('interests', interestIds)) !== interestIds.length) {
    throw AppError.badRequest('Ismeretlen érdeklődési kör.', [{ field: 'interestIds', rule: 'exists' }]);
  }

  await runInTransaction((transaction) =>
    userRepository.updateProfile(viewer.id, { ...fields, cityId }, interestIds, { transaction })
  );

  const me = await userRepository.findById(viewer.id);
  return getProfile(viewer, me.username);
}

module.exports = { getProfile, search, updateMe };
