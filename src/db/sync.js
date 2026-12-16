'use strict';

/**
 * Adatbázis létrehozása + táblák szinkronizálása a Sequelize modellekből.
 *
 *   npm run db:sync          -> hiányzó táblák létrehozása
 *   npm run db:sync:force    -> MINDEN tábla eldobása és újralétrehozása
 *
 * A sync után hozzáadja a CHECK feltételeket (MySQL 8.0.16+ kényszeríti ki).
 */
const mysql = require('mysql2/promise');
const config = require('../config');

const CHECKS = [
  {
    table: 'posts',
    name: 'chk_posts_type_content',
    expr: "(`type` = 'TEXT' AND `text` IS NOT NULL AND CHAR_LENGTH(TRIM(`text`)) > 0) OR (`type` = 'IMAGE' AND `imageUrl` IS NOT NULL)",
  },
  {
    table: 'follows',
    name: 'chk_follows_not_self',
    expr: '`followerId` <> `followeeId`',
  },
];

async function ensureDatabase() {
  const conn = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    ...(config.db.sslOptions && { ssl: config.db.sslOptions }),
  });
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${config.db.name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await conn.end();
}

async function addCheckConstraints(sequelize) {
  for (const check of CHECKS) {
    const [rows] = await sequelize.query(
      `SELECT CONSTRAINT_NAME FROM information_schema.TABLE_CONSTRAINTS
        WHERE TABLE_SCHEMA = :schema AND TABLE_NAME = :table AND CONSTRAINT_NAME = :name`,
      { replacements: { schema: config.db.name, table: check.table, name: check.name } }
    );
    if (rows.length === 0) {
      await sequelize.query(
        `ALTER TABLE \`${check.table}\` ADD CONSTRAINT \`${check.name}\` CHECK (${check.expr})`
      );
      console.log(`  + CHECK ${check.name}`);
    }
  }
}

async function sync({ force = false } = {}) {
  await ensureDatabase();
  // A modelleket csak az adatbázis létrehozása után töltjük be.
  const { sequelize } = require('../models');

  await sequelize.authenticate();
  if (force) {
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
    await sequelize.sync({ force: true });
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
  } else {
    await sequelize.sync();
  }
  await addCheckConstraints(sequelize);
  return sequelize;
}

module.exports = { sync };

if (require.main === module) {
  const force = process.argv.includes('--force');
  console.log(`Adatbázis szinkronizálása (${config.db.name})${force ? ' – FORCE' : ''}…`);
  sync({ force })
    .then(async (sequelize) => {
      console.log('Kész.');
      await sequelize.close();
    })
    .catch((err) => {
      console.error('Sikertelen szinkronizálás:', err.message);
      process.exit(1);
    });
}
