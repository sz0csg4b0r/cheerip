'use strict';

const fs = require('fs');
const config = require('./config');
const app = require('./app');
const { sequelize } = require('./models');

async function start() {
  fs.mkdirSync(config.upload.dir, { recursive: true });

  try {
    await sequelize.authenticate();
    console.log(`Adatbázis kapcsolat rendben (${config.db.name}@${config.db.host}).`);
  } catch (err) {
    console.error('Nem sikerült csatlakozni az adatbázishoz:', err.message);
    console.error('Tipp: futtasd előbb: npm run db:reset');
    process.exit(1);
  }

  const server = app.listen(config.port, () => {
    console.log(`Cheerip fut: http://localhost:${config.port}`);
  });

  const shutdown = async () => {
    server.close();
    await sequelize.close();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();
