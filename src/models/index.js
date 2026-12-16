'use strict';

const sequelize = require('../config/database');

const User = require('./user.model')(sequelize);
const Post = require('./post.model')(sequelize);
const Comment = require('./comment.model')(sequelize);
const Repost = require('./repost.model')(sequelize);
const Follow = require('./follow.model')(sequelize);
const { City, School, Company, Interest } = require('./dictionary.models')(sequelize);
const { Education, Work, UserInterest } = require('./profile.models')(sequelize);

const CASCADE = { onDelete: 'CASCADE', onUpdate: 'CASCADE' };

// --- Post, Comment, Repost ---
User.hasMany(Post, { foreignKey: 'authorId', as: 'posts', ...CASCADE });
Post.belongsTo(User, { foreignKey: 'authorId', as: 'author' });

Post.hasMany(Comment, { foreignKey: 'postId', as: 'comments', ...CASCADE });
Comment.belongsTo(Post, { foreignKey: 'postId', as: 'post' });
User.hasMany(Comment, { foreignKey: 'authorId', as: 'comments', ...CASCADE });
Comment.belongsTo(User, { foreignKey: 'authorId', as: 'author' });

Post.hasMany(Repost, { foreignKey: 'postId', as: 'reposts', ...CASCADE });
Repost.belongsTo(Post, { foreignKey: 'postId', as: 'post' });
User.hasMany(Repost, { foreignKey: 'userId', as: 'reposts', ...CASCADE });
Repost.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// --- Követés (önhivatkozó N:M) ---
const followFk = { onDelete: 'RESTRICT', onUpdate: 'RESTRICT' };
User.belongsToMany(User, {
  through: Follow,
  as: 'following',
  foreignKey: 'followerId',
  otherKey: 'followeeId',
  ...followFk,
});
User.belongsToMany(User, {
  through: Follow,
  as: 'followers',
  foreignKey: 'followeeId',
  otherKey: 'followerId',
  ...followFk,
});

// --- Profil és törzslisták ---
City.hasMany(User, { foreignKey: 'cityId', onDelete: 'SET NULL', onUpdate: 'CASCADE' });
User.belongsTo(City, { foreignKey: 'cityId', as: 'city' });

City.hasMany(School, { foreignKey: 'cityId', onDelete: 'SET NULL', onUpdate: 'CASCADE' });
School.belongsTo(City, { foreignKey: 'cityId', as: 'city' });

User.hasMany(Education, { foreignKey: 'userId', as: 'educations', ...CASCADE });
Education.belongsTo(User, { foreignKey: 'userId' });
School.hasMany(Education, { foreignKey: 'schoolId', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
Education.belongsTo(School, { foreignKey: 'schoolId', as: 'school' });

User.hasMany(Work, { foreignKey: 'userId', as: 'works', ...CASCADE });
Work.belongsTo(User, { foreignKey: 'userId' });
Company.hasMany(Work, { foreignKey: 'companyId', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
Work.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

User.belongsToMany(Interest, {
  through: UserInterest,
  as: 'interests',
  foreignKey: 'userId',
  otherKey: 'interestId',
  ...CASCADE,
});
Interest.belongsToMany(User, {
  through: UserInterest,
  as: 'users',
  foreignKey: 'interestId',
  otherKey: 'userId',
  ...CASCADE,
});

module.exports = {
  sequelize,
  User,
  Post,
  Comment,
  Repost,
  Follow,
  City,
  School,
  Company,
  Interest,
  Education,
  Work,
  UserInterest,
};
