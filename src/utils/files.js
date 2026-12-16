'use strict';

const fs = require('fs/promises');
const path = require('path');
const config = require('../config');

/** Feltöltött fájl publikus URL-je: /uploads/2026/11/<név>.jpg */
function publicUrlFor(absPath) {
  const rel = path.relative(config.upload.dir, absPath).split(path.sep).join('/');
  return `${config.upload.publicPath}/${rel}`;
}

/** Publikus URL -> abszolút útvonal (csak az uploads mappán belül). */
function absPathFor(publicUrl) {
  if (!publicUrl || !publicUrl.startsWith(`${config.upload.publicPath}/`)) return null;
  const rel = publicUrl.slice(config.upload.publicPath.length + 1);
  const abs = path.resolve(config.upload.dir, rel);
  return abs.startsWith(config.upload.dir + path.sep) ? abs : null;
}

/** Fájl törlése; hiba esetén csak naplóz (a post már konzisztens állapotban van). */
async function removeFile(absPath) {
  if (!absPath) return;
  try {
    await fs.unlink(absPath);
  } catch (err) {
    if (err.code !== 'ENOENT') console.warn('Képfájl törlése sikertelen:', absPath, err.message);
  }
}

async function removeByUrl(publicUrl) {
  return removeFile(absPathFor(publicUrl));
}

module.exports = { publicUrlFor, absPathFor, removeFile, removeByUrl };
