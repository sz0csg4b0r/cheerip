'use strict';

const AppError = require('../utils/AppError');
const { decodeCursor, buildPage } = require('../utils/cursor');
const postRepository = require('../repositories/post.repository');
const commentRepository = require('../repositories/comment.repository');

async function ensurePost(postId) {
  const post = await postRepository.findById(postId);
  if (!post) throw AppError.notFound('A post nem található.');
  return post;
}

/** Kommentek időrendben növekvő sorrendben, kurzoros lapozással. */
async function list(postId, { cursor, limit }) {
  await ensurePost(postId);
  const rows = await commentRepository.listByPost(postId, { cursor: decodeCursor(cursor), limit });
  return buildPage(rows, limit, (c) => ({ time: c.createdAt, id: c.id }));
}

async function create(viewer, postId, { text }) {
  await ensurePost(postId);
  const comment = await commentRepository.create({ postId, authorId: viewer.id, text });
  return commentRepository.findDetailedById(comment.id);
}

/** Törölheti a komment szerzője vagy a post tulajdonosa. */
async function remove(viewer, commentId) {
  const comment = await commentRepository.findById(commentId);
  if (!comment) throw AppError.notFound('A komment nem található.');

  if (comment.authorId !== viewer.id) {
    const post = await postRepository.findById(comment.postId);
    if (!post || post.authorId !== viewer.id) {
      throw AppError.forbidden('Csak a komment szerzője vagy a post tulajdonosa törölheti.');
    }
  }
  await commentRepository.destroy(comment);
}

module.exports = { list, create, remove };
