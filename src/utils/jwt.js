'use strict';

const jwt = require('jsonwebtoken');
const config = require('../config');

/** Token tartalma: sub (user id), username, iat, exp – HS256 aláírással. */
function signToken(user) {
  return jwt.sign({ sub: String(user.id), username: user.username }, config.jwt.secret, {
    algorithm: config.jwt.algorithm,
    expiresIn: config.jwt.expiresIn,
  });
}

function verifyToken(token) {
  return jwt.verify(token, config.jwt.secret, { algorithms: [config.jwt.algorithm] });
}

module.exports = { signToken, verifyToken };
