'use strict';

const postService = require('../services/post.service');
const { postDto } = require('../utils/dto');

async function create(req, res) {
  const post = await postService.create(req.user, req.validated.body, req.file);
  res.status(201).json(postDto(post));
}

async function getById(req, res) {
  const post = await postService.getById(req.validated.params.id, req.user);
  res.json(postDto(post));
}

async function update(req, res) {
  const post = await postService.update(req.user, req.validated.params.id, req.validated.body, req.file);
  res.json(postDto(post));
}

async function remove(req, res) {
  await postService.remove(req.user, req.validated.params.id);
  res.status(204).end();
}

module.exports = { create, getById, update, remove };
