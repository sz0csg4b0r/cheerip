'use strict';

const bcrypt = require('bcryptjs');
const config = require('../config');
const AppError = require('../utils/AppError');
const { signToken } = require('../utils/jwt');
const userRepository = require('../repositories/user.repository');

/**
 * A terv a login/regisztráció részleteit nyitva hagyta; ez egy egyszerű,
 * e-mail + jelszó alapú megvalósítás, ami JWT-t ad vissza.
 */
async function register({ username, displayName, email, password }) {
  if (await userRepository.isUsernameTaken(username)) {
    throw AppError.conflict('Ez a felhasználónév már foglalt.');
  }
  if (await userRepository.isEmailTaken(email)) {
    throw AppError.conflict('Ezzel az e-mail címmel már regisztráltak.');
  }
  const passwordHash = await bcrypt.hash(password, config.bcryptRounds);
  const created = await userRepository.create({ username, displayName, email, passwordHash });
  const user = await userRepository.findById(created.id);
  return { token: signToken(user), user };
}

async function login({ email, password }) {
  const user = await userRepository.findByEmailWithCredentials(email);
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw AppError.unauthorized('Hibás e-mail cím vagy jelszó.');
  return { token: signToken(user), user };
}

async function me(viewer) {
  const user = await userRepository.findById(viewer.id);
  if (!user) throw AppError.unauthorized('A felhasználó már nem létezik.');
  return user;
}

module.exports = { register, login, me };
