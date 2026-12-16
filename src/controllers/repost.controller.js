'use strict';

const repostService = require('../services/repost.service');

async function create(req, res) {
  const repost = await repostService.create(req.user, req.validated.params.id);
  res.status(201).json({
    id: repost.id,
    postId: repost.postId,
    userId: repost.userId,
    createdAt: new Date(repost.createdAt).toISOString(),
  });
}

async function remove(req, res) {
  await repostService.remove(req.user, req.validated.params.id);
  res.status(204).end();
}

module.exports = { create, remove };
