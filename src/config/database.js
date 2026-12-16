'use strict';

const { Sequelize } = require('sequelize');
const config = require('./index');

const sequelize = new Sequelize(config.db.name, config.db.user, config.db.password, {
  host: config.db.host,
  port: config.db.port,
  dialect: 'mysql',
  timezone: '+00:00',
  logging: config.db.logging ? console.log : false,
  dialectOptions: {
    charset: 'utf8mb4',
    dateStrings: false,
    ...(config.db.sslOptions && { ssl: config.db.sslOptions }),
  },
  define: {
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
    engine: 'InnoDB',
    underscored: false,
    freezeTableName: false,
  },
  pool: { max: 10, min: 0, idle: 10000 },
});

module.exports = sequelize;
