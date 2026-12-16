'use strict';

const { verifyToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');

/** Authorization: Bearer <token> -> token vagy null. Hibás formátum esetén hiba. */
function extractToken(req) {
  const header = req.headers.authorization;
  if (!header) return null;
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw AppError.unauthorized('Hibás Authorization fejléc (Bearer <token> várt).');
  }
  return token;
}

function userFromToken(token) {
  try {
    const payload = verifyToken(token);
    const id = Number(payload.sub);
    if (!Number.isInteger(id) || id <= 0) throw new Error('invalid sub');
    return { id, username: payload.username };
  } catch (err) {
    const msg =
      err.name === 'TokenExpiredError'
        ? 'A bejelentkezés lejárt, jelentkezz be újra.'
        : 'Érvénytelen token.';
    throw AppError.unauthorized(msg);
  }
}

/** Érvényes token nélkül 401; siker esetén req.user = { id, username }. */
function authRequired(req, res, next) {
  const token = extractToken(req);
  if (!token) throw AppError.unauthorized();
  req.user = userFromToken(token);
  next();
}

/** Token nélkül vendégként enged tovább (req.user = null); hibás token esetén 401. */
function authOptional(req, res, next) {
  const token = extractToken(req);
  req.user = token ? userFromToken(token) : null;
  next();
}

module.exports = { authRequired, authOptional };
