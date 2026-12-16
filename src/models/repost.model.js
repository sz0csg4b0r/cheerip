'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'Repost',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      postId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      createdAt: { type: DataTypes.DATE(3), allowNull: false },
    },
    {
      tableName: 'reposts',
      timestamps: true,
      updatedAt: false,
      indexes: [
        { name: 'reposts_post_user_unique', unique: true, fields: ['postId', 'userId'] },
        { name: 'reposts_user_created_id', fields: ['userId', 'createdAt', 'id'] },
      ],
    }
  );
