'use strict';

/**
 * Üzleti / várt hiba. A service dobja, az errorHandler alakítja JSON-né.
 *   throw new AppError(403, 'FORBIDDEN', 'Csak a szerző módosíthatja a postot.');
 */
class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    if (details) this.details = details;
  }

  static badRequest(message, details) {
    return new AppError(400, 'VALIDATION_ERROR', message, details);
  }
  static unauthorized(message = 'Bejelentkezés szükséges.') {
    return new AppError(401, 'UNAUTHORIZED', message);
  }
  static forbidden(message = 'Nincs jogosultságod ehhez a művelethez.') {
    return new AppError(403, 'FORBIDDEN', message);
  }
  static notFound(message = 'A keresett elem nem található.') {
    return new AppError(404, 'NOT_FOUND', message);
  }
  static conflict(message) {
    return new AppError(409, 'CONFLICT', message);
  }
}

module.exports = AppError;
