'use strict';

const multer = require('multer');
const { UniqueConstraintError, ForeignKeyConstraintError, ValidationError } = require('sequelize');
const AppError = require('../utils/AppError');
const { removeFile } = require('../utils/files');
const config = require('../config');

/** Ismeretlen /api útvonal -> 404 JSON. */
function apiNotFound(req, res, next) {
  next(AppError.notFound(`Nincs ilyen végpont: ${req.method} ${req.originalUrl}`));
}

function normalize(err) {
  if (err instanceof AppError) return err;

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      const mb = Math.round(config.upload.maxSizeBytes / 1024 / 1024);
      return new AppError(413, 'FILE_TOO_LARGE', `A kép legfeljebb ${mb} MB lehet.`);
    }
    return AppError.badRequest(`Hibás fájlfeltöltés (${err.code}).`, [
      { field: err.field || 'image', rule: err.code },
    ]);
  }

  // Hibás JSON törzs
  if (err.type === 'entity.parse.failed') {
    return AppError.badRequest('A kérés törzse nem érvényes JSON.');
  }

  if (err instanceof UniqueConstraintError) {
    return AppError.conflict('Ez az elem már létezik.');
  }
  if (err instanceof ForeignKeyConstraintError) {
    return AppError.badRequest('Hivatkozott elem nem létezik.');
  }
  if (err instanceof ValidationError) {
    return AppError.badRequest(
      err.errors?.[0]?.message || 'Érvénytelen adat.',
      (err.errors || []).map((e) => ({ field: e.path, rule: e.validatorKey || e.type }))
    );
  }
  // MySQL CHECK megsértése
  if (err.original?.code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
    return AppError.badRequest('Az adat nem felel meg az adatbázis szabályainak.');
  }
  return null;
}

/** Központi hibakezelő: minden hibát egységes JSON válasszá alakít. */
// eslint-disable-next-line no-unused-vars
async function errorHandler(err, req, res, next) {
  // Ha a kérés hibával zárult, a feltöltött fájlra nincs szükség.
  if (req.file?.path) await removeFile(req.file.path);

  const appError = normalize(err);
  if (!appError) {
    console.error(err);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Váratlan hiba történt.' },
    });
  }

  const body = { error: { code: appError.code, message: appError.message } };
  if (appError.details) body.error.details = appError.details;
  res.status(appError.status).json(body);
}

module.exports = { errorHandler, apiNotFound };
