'use strict';

const { QueryTypes } = require('sequelize');
const { sequelize } = require('../models');

/** Date -> 'YYYY-MM-DD HH:MM:SS.mmm' (UTC), hogy a DATETIME(3) összevetés pontos legyen. */
const toSqlDateTime = (d) => (d ? new Date(d).toISOString().replace('T', ' ').replace('Z', '') : null);

/** A nyers sorok típusainak egységesítése (az UNION miatt a driver stringet is adhat). */
const normalizeRows = (rows) =>
  rows.map((r) => ({
    postId: Number(r.postId),
    sortTime: new Date(r.sortTime),
    kind: r.kind,
    repostUserId: r.repostUserId === null ? null : Number(r.repostUserId),
  }));

/**
 * Idővonal lekérdezése két forrás uniójából:
 *   1. postok, ahol authorId a megadott körbe tartozik (sortTime = posts.createdAt)
 *   2. repostok, ahol reposts.userId a megadott körbe tartozik (sortTime = reposts.createdAt)
 * Ha ugyanaz a post többször szerepelne, csak a legfrissebb sortTime-ú előfordulása marad.
 *
 * scope:
 *   'network' -> a user és a követettjei (személyes főoldal)
 *   'user'    -> csak a user (saját postok / adatlap postjai)
 *
 * Visszaad: limit+1 sort { postId, sortTime, kind, repostUserId } (a lapozás miatt).
 */
async function findTimeline({ scope, userId, cursor, limit }) {
  const circle =
    scope === 'network'
      ? (col) => `(${col} = :userId OR ${col} IN (SELECT f.followeeId FROM follows AS f WHERE f.followerId = :userId))`
      : (col) => `${col} = :userId`;

  const cursorCond = cursor
    ? 'AND (t.sortTime < :cursorTime OR (t.sortTime = :cursorTime AND t.postId < :cursorId))'
    : '';

  const sql = `
    SELECT t.postId, t.sortTime, t.kind, t.repostUserId
    FROM (
      SELECT u.*,
             ROW_NUMBER() OVER (PARTITION BY u.postId ORDER BY u.sortTime DESC, u.kind ASC) AS rn
      FROM (
        SELECT p.id AS postId, p.createdAt AS sortTime, 'POST' AS kind, CAST(NULL AS UNSIGNED) AS repostUserId
          FROM posts AS p
         WHERE ${circle('p.authorId')}
        UNION ALL
        SELECT r.postId AS postId, r.createdAt AS sortTime, 'REPOST' AS kind, r.userId AS repostUserId
          FROM reposts AS r
         WHERE ${circle('r.userId')}
      ) AS u
    ) AS t
    WHERE t.rn = 1 ${cursorCond}
    ORDER BY t.sortTime DESC, t.postId DESC
    LIMIT :limit`;

  const rows = await sequelize.query(sql, {
    type: QueryTypes.SELECT,
    replacements: {
      userId,
      cursorTime: toSqlDateTime(cursor?.time),
      cursorId: cursor?.id ?? null,
      limit: limit + 1,
    },
  });
  return normalizeRows(rows);
}

/** Vendég (globális) feed: csak postok, szűrés nélkül. */
async function findGlobal({ cursor, limit }) {
  const cursorCond = cursor
    ? 'WHERE (p.createdAt < :cursorTime OR (p.createdAt = :cursorTime AND p.id < :cursorId))'
    : '';
  const sql = `
    SELECT p.id AS postId, p.createdAt AS sortTime, 'POST' AS kind, CAST(NULL AS UNSIGNED) AS repostUserId
      FROM posts AS p
      ${cursorCond}
     ORDER BY p.createdAt DESC, p.id DESC
     LIMIT :limit`;

  const rows = await sequelize.query(sql, {
    type: QueryTypes.SELECT,
    replacements: {
      cursorTime: toSqlDateTime(cursor?.time),
      cursorId: cursor?.id ?? null,
      limit: limit + 1,
    },
  });
  return normalizeRows(rows);
}

module.exports = { findTimeline, findGlobal };
