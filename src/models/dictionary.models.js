'use strict';

const { DataTypes } = require('sequelize');

/** Törzslisták: City, School, Company, Interest. */
module.exports = (sequelize) => {
  const City = sequelize.define(
    'City',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(100), allowNull: false, unique: 'cities_name_unique' },
    },
    { tableName: 'cities', timestamps: false }
  );

  const School = sequelize.define(
    'School',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(150), allowNull: false },
      cityId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    },
    { tableName: 'schools', timestamps: false }
  );

  const Company = sequelize.define(
    'Company',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(150), allowNull: false, unique: 'companies_name_unique' },
    },
    { tableName: 'companies', timestamps: false }
  );

  const Interest = sequelize.define(
    'Interest',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(80), allowNull: false, unique: 'interests_name_unique' },
    },
    { tableName: 'interests', timestamps: false }
  );

  return { City, School, Company, Interest };
};
