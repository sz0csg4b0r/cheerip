'use strict';

const AppError = require('../utils/AppError');
const { decodeCursor, buildPage } = require('../utils/cursor');
const feedRepository = require('../repositories/feed.repository');
const postRepository = require('../repositories/post.repository');
const repostRepository = require('../repositories/repost.repository');
const userRepository = require('../repositories/user.repository');
const followRepository = require('../repositories/follow.repository');

/** Feed sorokból (postId, sortTime, kind, repostUserId) teljes feed elemek. */
async function hydrate(rows, limit, viewerId) {
  const page = buildPage(rows, limit, (r) => ({ time: r.sortTime, id: r.postId }));

  const postIds = page.items.map((r) => r.postId);
  const repostUserIds = [...new Set(page.items.filter((r) => r.repostUserId).map((r) => r.repostUserId))];

  const [posts, users] = await Promise.all([
    postRepository.findDetailedByIds(postIds, { viewerId }),
    repostRepository.findUsersByIds(repostUserIds),
  ]);

  const items = page.items
    .filter((r) => posts.has(r.postId)) // közben törölt post kimarad
    .map((r) => ({
      kind: r.kind,
      sortTime: r.sortTime,
      repostedBy: r.kind === 'REPOST' ? users.get(r.repostUserId) : undefined,
      post: posts.get(r.postId),
    }));

  return { items, nextCursor: page.nextCursor };
}

/** Főoldal: usernek személyes (saját + követettek), vendégnek globális. */
async function getFeed(viewer, { cursor, limit }) {
  const c = decodeCursor(cursor);
  const rows = viewer
    ? await feedRepository.findTimeline({ scope: 'network', userId: viewer.id, cursor: c, limit })
    : await feedRepository.findGlobal({ cursor: c, limit });
  return hydrate(rows, limit, viewer?.id ?? null);
}

/** Saját postok és repostok. */
async function getMyPosts(viewer, { cursor, limit }) {
  const rows = await feedRepository.findTimeline({
    scope: 'user', userId: viewer.id, cursor: decodeCursor(cursor), limit,
  });
  return hydrate(rows, limit, viewer.id);
}

/** Egy user postjai és repostjai – csak követőnek (vagy saját magának). */
async function getUserPosts(viewer, username, { cursor, limit }) {
  const user = await userRepository.findByUsername(username);
  if (!user) throw AppError.notFound('Nincs ilyen felhasználó.');

  if (user.id !== viewer.id && !(await followRepository.exists(viewer.id, user.id))) {
    throw AppError.forbidden('A postok csak a követők számára láthatók.');
  }

  const rows = await feedRepository.findTimeline({
    scope: 'user', userId: user.id, cursor: decodeCursor(cursor), limit,
  });
  return hydrate(rows, limit, viewer.id);
}

module.exports = { getFeed, getMyPosts, getUserPosts };
