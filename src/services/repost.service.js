'use strict';

const AppError = require('../utils/AppError');
const postRepository = require('../repositories/post.repository');
const repostRepository = require('../repositories/repost.repository');
const followRepository = require('../repositories/follow.repository');

/** Repost: csak követett user postját, a sajátot nem, és csak egyszer. */
async function create(viewer, postId) {
  const post = await postRepository.findById(postId);
  if (!post) throw AppError.notFound('A post nem található.');
  if (post.authorId === viewer.id) throw AppError.conflict('A saját postodat nem repostolhatod.');

  if (!(await followRepository.exists(viewer.id, post.authorId))) {
    throw AppError.forbidden('Csak követett felhasználó postját repostolhatod.');
  }
  if (await repostRepository.find(postId, viewer.id)) {
    throw AppError.conflict('Ezt a postot már repostoltad.');
  }
  return repostRepository.create({ postId, userId: viewer.id });
}

async function remove(viewer, postId) {
  const repost = await repostRepository.find(postId, viewer.id);
  if (!repost) throw AppError.notFound('Nincs ilyen repostod.');
  await repostRepository.destroy(repost);
}

module.exports = { create, remove };
