'use strict';

const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define(
    'User',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      username: {
        type: DataTypes.STRING(30),
        allowNull: false,
        unique: 'users_username_unique',
        validate: { is: /^[a-zA-Z0-9_.]{3,30}$/ },
      },
      displayName: { type: DataTypes.STRING(50), allowNull: false },
      avatarUrl: { type: DataTypes.STRING(255), allowNull: true },
      bio: { type: DataTypes.STRING(300), allowNull: true },
      birthYear: { type: DataTypes.SMALLINT, allowNull: true },
      cityId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
      website: { type: DataTypes.STRING(255), allowNull: true },
      // A login mezői – a terv szerint "a login megtervezésekor kerülnek be".
      email: { type: DataTypes.STRING(120), allowNull: false, unique: 'users_email_unique' },
      passwordHash: { type: DataTypes.STRING(100), allowNull: false },
      createdAt: { type: DataTypes.DATE(3), allowNull: false },
      updatedAt: { type: DataTypes.DATE(3), allowNull: false },
    },
    {
      tableName: 'users',
      timestamps: true,
      indexes: [{ name: 'users_city_id', fields: ['cityId'] }],
      defaultScope: { attributes: { exclude: ['passwordHash', 'email'] } },
      scopes: { withCredentials: { attributes: { include: ['passwordHash', 'email'] } } },
    }
  );
