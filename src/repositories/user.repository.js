'use strict';

const { Op } = require('sequelize');
const {
  sequelize, User, City, School, Company, Interest, Education, Work, UserInterest,
} = require('../models');

function findById(id) {
  return User.findByPk(id);
}

function findByUsername(username) {
  return User.findOne({ where: { username } });
}

function findByEmailWithCredentials(email) {
  return User.scope('withCredentials').findOne({ where: { email } });
}

async function isUsernameTaken(username) {
  return (await User.count({ where: { username } })) > 0;
}

async function isEmailTaken(email) {
  return (await User.scope('withCredentials').count({ where: { email } })) > 0;
}

function create(data) {
  return User.create(data);
}

/** Teljes adatlap: város, tanulmányok, munkahelyek, érdeklődési körök. */
function findProfileByUsername(username) {
  return User.findOne({
    where: { username },
    include: [
      { model: City, as: 'city', attributes: ['id', 'name'] },
      {
        model: Education,
        as: 'educations',
        include: [{ model: School, as: 'school', attributes: ['id', 'name'] }],
      },
      {
        model: Work,
        as: 'works',
        include: [{ model: Company, as: 'company', attributes: ['id', 'name'] }],
      },
      { model: Interest, as: 'interests', attributes: ['id', 'name'], through: { attributes: [] } },
    ],
    order: [
      [{ model: Education, as: 'educations' }, 'fromYear', 'DESC'],
      [{ model: Work, as: 'works' }, 'fromYear', 'DESC'],
    ],
  });
}

/**
 * Ismerőskeresés: név/felhasználónév + város, iskola, munkahely, érdeklődés szerint.
 * A keresőt magát kihagyja; isFollowing mezőt ad.
 */
function search({ viewerId, q, cityId, schoolId, companyId, interestId, limit }) {
  const where = { id: { [Op.ne]: viewerId } };
  const and = [];

  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    and.push({ [Op.or]: [{ username: { [Op.like]: like } }, { displayName: { [Op.like]: like } }] });
  }
  if (cityId) where.cityId = cityId;
  if (schoolId) {
    and.push(sequelize.literal(
      `EXISTS(SELECT 1 FROM educations AS e WHERE e.userId = \`User\`.\`id\` AND e.schoolId = ${sequelize.escape(schoolId)})`
    ));
  }
  if (companyId) {
    and.push(sequelize.literal(
      `EXISTS(SELECT 1 FROM works AS w WHERE w.userId = \`User\`.\`id\` AND w.companyId = ${sequelize.escape(companyId)})`
    ));
  }
  if (interestId) {
    and.push(sequelize.literal(
      `EXISTS(SELECT 1 FROM user_interests AS ui WHERE ui.userId = \`User\`.\`id\` AND ui.interestId = ${sequelize.escape(interestId)})`
    ));
  }
  if (and.length) where[Op.and] = and;

  return User.findAll({
    where,
    attributes: {
      include: [[
        sequelize.literal(
          `EXISTS(SELECT 1 FROM follows AS f WHERE f.followerId = ${sequelize.escape(viewerId)} AND f.followeeId = \`User\`.\`id\`)`
        ),
        'isFollowing',
      ]],
    },
    include: [{ model: City, as: 'city', attributes: ['id', 'name'] }],
    order: [['displayName', 'ASC'], ['id', 'ASC']],
    limit,
  });
}

/** Saját profil frissítése az érdeklődési körökkel együtt (tranzakcióban). */
async function updateProfile(userId, data, interestIds, { transaction } = {}) {
  await User.update(data, { where: { id: userId }, transaction });
  await UserInterest.destroy({ where: { userId }, transaction });
  if (interestIds.length) {
    await UserInterest.bulkCreate(
      interestIds.map((interestId) => ({ userId, interestId })),
      { transaction }
    );
  }
}

module.exports = {
  findById,
  findByUsername,
  findByEmailWithCredentials,
  isUsernameTaken,
  isEmailTaken,
  create,
  findProfileByUsername,
  search,
  updateProfile,
};
