'use strict';

const { DataTypes } = require('sequelize');

/** A userhez kapcsolódó profiltáblák: Education, Work, UserInterest. */
module.exports = (sequelize) => {
  const Education = sequelize.define(
    'Education',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      schoolId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      level: {
        type: DataTypes.ENUM('PRIMARY', 'SECONDARY', 'UNIVERSITY', 'OTHER'),
        allowNull: false,
      },
      fromYear: { type: DataTypes.SMALLINT, allowNull: false },
      toYear: { type: DataTypes.SMALLINT, allowNull: true },
    },
    {
      tableName: 'educations',
      timestamps: false,
      indexes: [{ name: 'educations_school_id', fields: ['schoolId'] }],
    }
  );

  const Work = sequelize.define(
    'Work',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      companyId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      position: { type: DataTypes.STRING(80), allowNull: true },
      fromYear: { type: DataTypes.SMALLINT, allowNull: false },
      toYear: { type: DataTypes.SMALLINT, allowNull: true },
    },
    {
      tableName: 'works',
      timestamps: false,
      indexes: [{ name: 'works_company_id', fields: ['companyId'] }],
    }
  );

  const UserInterest = sequelize.define(
    'UserInterest',
    {
      userId: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, allowNull: false },
      interestId: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, allowNull: false },
    },
    { tableName: 'user_interests', timestamps: false }
  );

  return { Education, Work, UserInterest };
};
