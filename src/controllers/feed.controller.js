'use strict';

const feedService = require('../services/feed.service');
const { pageDto, feedItemDto } = require('../utils/dto');

/** GET /api/feed – usernek személyes, vendégnek globális. */
async function getFeed(req, res) {
  const page = await feedService.getFeed(req.user, req.validated.query);
  res.json(pageDto(page, feedItemDto));
}

async function getMyPosts(req, res) {
  const page = await feedService.getMyPosts(req.user, req.validated.query);
  res.json(pageDto(page, feedItemDto));
}

async function getUserPosts(req, res) {
  const page = await feedService.getUserPosts(req.user, req.validated.params.username, req.validated.query);
  res.json(pageDto(page, feedItemDto));
}

module.exports = { getFeed, getMyPosts, getUserPosts };
