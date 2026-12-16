'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'Comment',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      postId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      authorId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      text: { type: DataTypes.STRING(280), allowNull: false, validate: { len: [1, 280] } },
      createdAt: { type: DataTypes.DATE(3), allowNull: false },
    },
    {
      tableName: 'comments',
      timestamps: true,
      updatedAt: false,
      indexes: [{ name: 'comments_post_created', fields: ['postId', 'createdAt'] }],
    }
  );
