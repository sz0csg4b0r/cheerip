'use strict';

const AppError = require('./AppError');

/**
 * Kurzor: az utolsó elem rendezési idejének és azonosítójának base64-kódolt párosa.
 *   "2026-11-28T16:58:40.000Z|1851" -> "MjAyNi0xMS0yOFQxNjo1ODo0MC4wMDBafDE4NTE="
 */
function encodeCursor(sortTime, id) {
  const iso = new Date(sortTime).toISOString();
  return Buffer.from(`${iso}|${id}`, 'utf8').toString('base64');
}

function decodeCursor(cursor) {
  if (!cursor) return null;
  const raw = Buffer.from(String(cursor), 'base64').toString('utf8');
  const [iso, idStr] = raw.split('|');
  const time = new Date(iso);
  const id = Number(idStr);
  if (!iso || Number.isNaN(time.getTime()) || !Number.isInteger(id) || id <= 0) {
    throw AppError.badRequest('Érvénytelen kurzor.', [{ field: 'cursor', rule: 'format' }]);
  }
  return { time, id };
}

/**
 * A limit+1 elemes lekérdezésből előállítja az oldalt és a nextCursor-t.
 * getSort(item) -> { time, id }
 */
function buildPage(rows, limit, getSort) {
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  let nextCursor = null;
  if (hasMore && items.length > 0) {
    const { time, id } = getSort(items[items.length - 1]);
    nextCursor = encodeCursor(time, id);
  }
  return { items, nextCursor };
}

module.exports = { encodeCursor, decodeCursor, buildPage };
