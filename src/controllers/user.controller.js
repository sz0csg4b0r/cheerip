'use strict';

const userService = require('../services/user.service');
const followService = require('../services/follow.service');
const { profileDto, searchResultDto } = require('../utils/dto');

async function getProfile(req, res) {
  const { user, extra } = await userService.getProfile(req.user, req.validated.params.username);
  res.json(profileDto(user, extra));
}

async function search(req, res) {
  const users = await userService.search(req.user, req.validated.query);
  res.json({ items: users.map(searchResultDto) });
}

async function follow(req, res) {
  const f = await followService.follow(req.user, req.validated.params.id);
  res.status(201).json({
    followerId: f.followerId,
    followeeId: f.followeeId,
    createdAt: new Date(f.createdAt).toISOString(),
  });
}

async function unfollow(req, res) {
  await followService.unfollow(req.user, req.validated.params.id);
  res.status(204).end();
}

async function updateMe(req, res) {
  const { user, extra } = await userService.updateMe(req.user, req.validated.body);
  res.json(profileDto(user, extra));
}

module.exports = { getProfile, search, follow, unfollow, updateMe };
