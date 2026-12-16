'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'Post',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      authorId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      type: { type: DataTypes.ENUM('TEXT', 'IMAGE'), allowNull: false },
      text: { type: DataTypes.STRING(280), allowNull: true },
      imageUrl: { type: DataTypes.STRING(255), allowNull: true },
      createdAt: { type: DataTypes.DATE(3), allowNull: false },
      updatedAt: { type: DataTypes.DATE(3), allowNull: false },
      editedAt: { type: DataTypes.DATE(3), allowNull: true },
    },
    {
      tableName: 'posts',
      timestamps: true,
      indexes: [
        { name: 'posts_author_created_id', fields: ['authorId', 'createdAt', 'id'] },
        { name: 'posts_created_id', fields: ['createdAt', 'id'] },
      ],
      validate: {
        // Ugyanaz a szabály, mint az adatbázis CHECK feltétele (lásd db/sync.js).
        typeMatchesContent() {
          if (this.type === 'TEXT' && (!this.text || !this.text.trim())) {
            throw new Error('TEXT típusú postnál a szöveg kötelező.');
          }
          if (this.type === 'IMAGE' && !this.imageUrl) {
            throw new Error('IMAGE típusú postnál a kép kötelező.');
          }
        },
      },
    }
  );
