'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const config = require('../config');
const AppError = require('../utils/AppError');

const storage = multer.diskStorage({
  // uploads/2026/11/
  destination(req, file, cb) {
    const now = new Date();
    const dir = path.join(
      config.upload.dir,
      String(now.getUTCFullYear()),
      String(now.getUTCMonth() + 1).padStart(2, '0')
    );
    fs.mkdir(dir, { recursive: true }, (err) => cb(err, dir));
  },
  filename(req, file, cb) {
    const ext = config.upload.allowedMimeTypes[file.mimetype] || '';
    cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  if (!config.upload.allowedMimeTypes[file.mimetype]) {
    return cb(
      new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Csak JPG, PNG, WebP vagy GIF kép tölthető fel.')
    );
  }
  cb(null, true);
}

const multerInstance = multer({
  storage,
  fileFilter,
  limits: { fileSize: config.upload.maxSizeBytes, files: 1 },
});

/** multipart/form-data: type, text, image (opcionális fájl). */
const uploadImage = multerInstance.single('image');

module.exports = { uploadImage };
