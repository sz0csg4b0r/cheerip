'use strict';

/**
 * DTO-mapperek: a controller ezekkel állítja össze a válasz JSON-jét,
 * így belső mező (pl. passwordHash, email) nem kerülhet ki.
 */

const plain = (x) => (x && typeof x.get === 'function' ? x.get({ plain: true }) : x);
const toIso = (d) => (d ? new Date(d).toISOString() : null);
const toInt = (v) => (v === null || v === undefined ? 0 : Number(v));

function userSummaryDto(user) {
  const u = plain(user);
  if (!u) return null;
  return {
    id: u.id,
    username: u.username,
    displayName: u.displayName,
    avatarUrl: u.avatarUrl ?? null,
  };
}

function postDto(post) {
  const p = plain(post);
  const dto = {
    id: p.id,
    type: p.type,
    text: p.text ?? null,
    imageUrl: p.imageUrl ?? null,
    author: userSummaryDto(p.author),
    createdAt: toIso(p.createdAt),
    editedAt: toIso(p.editedAt),
    commentCount: toInt(p.commentCount),
    repostCount: toInt(p.repostCount),
  };
  // Csak bejelentkezett nézőnél van értelme.
  if (p.repostedByMe !== undefined) dto.repostedByMe = Boolean(Number(p.repostedByMe));
  return dto;
}

function commentDto(comment) {
  const c = plain(comment);
  return {
    id: c.id,
    postId: c.postId,
    text: c.text,
    author: userSummaryDto(c.author),
    createdAt: toIso(c.createdAt),
  };
}

/** Feed elem: { kind, sortTime, repostedBy?, post } */
function feedItemDto(item) {
  const dto = { kind: item.kind, sortTime: toIso(item.sortTime) };
  if (item.kind === 'REPOST') dto.repostedBy = userSummaryDto(item.repostedBy);
  dto.post = postDto(item.post);
  return dto;
}

function pageDto(page, mapItem) {
  return { items: page.items.map(mapItem), nextCursor: page.nextCursor };
}

function profileDto(user, extra = {}) {
  const u = plain(user);
  return {
    id: u.id,
    username: u.username,
    displayName: u.displayName,
    avatarUrl: u.avatarUrl ?? null,
    bio: u.bio ?? null,
    birthYear: u.birthYear ?? null,
    website: u.website ?? null,
    city: u.city ? { id: u.city.id, name: u.city.name } : null,
    educations: (u.educations || []).map((e) => ({
      id: e.id,
      level: e.level,
      fromYear: e.fromYear,
      toYear: e.toYear,
      school: e.school ? { id: e.school.id, name: e.school.name } : null,
    })),
    works: (u.works || []).map((w) => ({
      id: w.id,
      position: w.position,
      fromYear: w.fromYear,
      toYear: w.toYear,
      company: w.company ? { id: w.company.id, name: w.company.name } : null,
    })),
    interests: (u.interests || []).map((i) => ({ id: i.id, name: i.name })),
    createdAt: toIso(u.createdAt),
    followerCount: toInt(extra.followerCount),
    followingCount: toInt(extra.followingCount),
    postCount: toInt(extra.postCount),
    isFollowing: Boolean(extra.isFollowing),
    isMe: Boolean(extra.isMe),
  };
}

function searchResultDto(user) {
  const u = plain(user);
  return {
    ...userSummaryDto(u),
    bio: u.bio ?? null,
    city: u.city ? { id: u.city.id, name: u.city.name } : null,
    isFollowing: Boolean(Number(u.isFollowing)),
  };
}

function dictionaryItemDto(item) {
  const i = plain(item);
  const dto = { id: i.id, name: i.name };
  if (i.cityId !== undefined) dto.cityId = i.cityId;
  return dto;
}

module.exports = {
  userSummaryDto,
  postDto,
  commentDto,
  feedItemDto,
  pageDto,
  profileDto,
  searchResultDto,
  dictionaryItemDto,
};
