'use strict';

const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const ROOT_DIR = path.resolve(__dirname, '../..');

function required(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Hiányzó környezeti változó: ${name} (lásd .env.example)`);
  }
  return value;
}

const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  rootDir: ROOT_DIR,

  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    ssl: process.env.DB_SSL === 'true',
    name: required('DB_NAME', 'cheerip'),
    user: required('DB_USER', 'root'),
    password: process.env.DB_PASSWORD || '',
    logging: process.env.DB_LOGGING === 'true',
  },

  jwt: {
    secret: required('JWT_SECRET'),
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    algorithm: 'HS256',
  },

  bcryptRounds: Number(process.env.BCRYPT_ROUNDS || 10),

  upload: {
    dir: path.resolve(ROOT_DIR, process.env.UPLOAD_DIR || 'uploads'),
    publicPath: '/uploads',
    maxSizeBytes: Number(process.env.UPLOAD_MAX_SIZE_MB || 5) * 1024 * 1024,
    allowedMimeTypes: {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/gif': '.gif',
    },
  },

  pagination: {
    defaultLimit: 20,
    maxLimit: 50,
  },
};


function buildSsl(db) {
  if (!db.ssl) return undefined;
  const ssl = { rejectUnauthorized: db.sslRejectUnauthorized };
  if (db.sslCa) ssl.ca = fs.readFileSync(path.resolve(ROOT_DIR, db.sslCa), 'utf8');
  return ssl;
}

config.db.sslOptions = buildSsl(config.db);



module.exports = config;
