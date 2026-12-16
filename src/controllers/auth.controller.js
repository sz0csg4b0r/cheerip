'use strict';

const authService = require('../services/auth.service');
const { userSummaryDto } = require('../utils/dto');

async function register(req, res) {
  const { token, user } = await authService.register(req.validated.body);
  res.status(201).json({ token, user: userSummaryDto(user) });
}

async function login(req, res) {
  const { token, user } = await authService.login(req.validated.body);
  res.json({ token, user: userSummaryDto(user) });
}

async function me(req, res) {
  const user = await authService.me(req.user);
  res.json(userSummaryDto(user));
}

module.exports = { register, login, me };
