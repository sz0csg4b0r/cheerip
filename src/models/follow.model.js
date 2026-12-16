'use strict';

const { DataTypes } = require('sequelize');

/**
 * Követés: összetett elsődleges kulcs (followerId, followeeId).
 * A followerId <> followeeId CHECK feltételt a db/sync.js adja hozzá.
 *
 * Megjegyzés: MySQL 8-ban egy CHECK feltételben szereplő oszlopon nem lehet
 * CASCADE / SET NULL hivatkozási művelet, ezért itt RESTRICT van.
 */
module.exports = (sequelize) =>
  sequelize.define(
    'Follow',
    {
      followerId: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'RESTRICT',
        onUpdate: 'RESTRICT',
      },
      followeeId: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'RESTRICT',
        onUpdate: 'RESTRICT',
      },
      createdAt: { type: DataTypes.DATE(3), allowNull: false },
    },
    {
      tableName: 'follows',
      timestamps: true,
      updatedAt: false,
      indexes: [{ name: 'follows_followee', fields: ['followeeId'] }],
    }
  );
