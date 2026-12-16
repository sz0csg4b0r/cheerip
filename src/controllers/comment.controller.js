'use strict';

const commentService = require('../services/comment.service');
const { commentDto, pageDto } = require('../utils/dto');

async function list(req, res) {
  const page = await commentService.list(req.validated.params.id, req.validated.query);
  res.json(pageDto(page, commentDto));
}

async function create(req, res) {
  const comment = await commentService.create(req.user, req.validated.params.id, req.validated.body);
  res.status(201).json(commentDto(comment));
}

async function remove(req, res) {
  await commentService.remove(req.user, req.validated.params.id);
  res.status(204).end();
}

module.exports = { list, create, remove };
