'use strict';

/**
 * Seed: törzslisták + tesztadatok.
 *
 *   npm run db:seed     -> az összes tábla kiürítése, majd feltöltése
 *   npm run db:reset    -> sync --force + seed
 *
 * A képes tesztpostok fájljait a seeders/assets mappából másolja az uploads/seed mappába.
 */
const fs = require('fs/promises');
const path = require('path');
const bcrypt = require('bcryptjs');
const config = require('../config');
const master = require('../../seeders/masterData');
const testData = require('../../seeders/testData');

const ASSETS_DIR = path.resolve(config.rootDir, 'seeders/assets');

const minutesAgo = (m) => new Date(Date.now() - m * 60 * 1000);

async function copySeedImage(fileName) {
  const targetDir = path.join(config.upload.dir, 'seed');
  await fs.mkdir(targetDir, { recursive: true });
  await fs.copyFile(path.join(ASSETS_DIR, fileName), path.join(targetDir, fileName));
  return `${config.upload.publicPath}/seed/${fileName}`;
}

async function seed() {
  const models = require('../models');
  const { sequelize } = models;

  const tables = [
    'user_interests', 'works', 'educations', 'reposts', 'comments', 'follows',
    'posts', 'users', 'schools', 'cities', 'companies', 'interests',
  ];
  await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
  for (const table of tables) await sequelize.query(`TRUNCATE TABLE \`${table}\``);
  await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');

  await sequelize.transaction(async (transaction) => {
    const opts = { transaction };

    // --- Törzslisták ---
    const cities = await models.City.bulkCreate(master.cities.map((name) => ({ name })), opts);
    const cityId = Object.fromEntries(cities.map((c) => [c.name, c.id]));

    const schools = await models.School.bulkCreate(
      master.schools.map(([name, city]) => ({ name, cityId: cityId[city] ?? null })),
      opts
    );
    const schoolId = Object.fromEntries(schools.map((s) => [s.name, s.id]));

    const companies = await models.Company.bulkCreate(master.companies.map((name) => ({ name })), opts);
    const companyId = Object.fromEntries(companies.map((c) => [c.name, c.id]));

    const interests = await models.Interest.bulkCreate(master.interests.map((name) => ({ name })), opts);
    const interestId = Object.fromEntries(interests.map((i) => [i.name, i.id]));

    // --- Userek és profiladatok ---
    const passwordHash = await bcrypt.hash(testData.PASSWORD, config.bcryptRounds);
    const userId = {};
    for (const u of testData.users) {
      const created = await models.User.create(
        {
          username: u.username,
          displayName: u.displayName,
          email: u.email,
          passwordHash,
          bio: u.bio,
          birthYear: u.birthYear,
          cityId: cityId[u.city] ?? null,
          website: u.website,
          createdAt: minutesAgo(60 * 24 * 30),
        },
        opts
      );
      userId[u.username] = created.id;

      for (const e of u.educations) {
        await models.Education.create(
          { userId: created.id, schoolId: schoolId[e.school], level: e.level, fromYear: e.fromYear, toYear: e.toYear },
          opts
        );
      }
      for (const w of u.works) {
        await models.Work.create(
          { userId: created.id, companyId: companyId[w.company], position: w.position, fromYear: w.fromYear, toYear: w.toYear },
          opts
        );
      }
      await models.UserInterest.bulkCreate(
        u.interests.map((name) => ({ userId: created.id, interestId: interestId[name] })),
        opts
      );
    }

    // --- Követések ---
    await models.Follow.bulkCreate(
      testData.follows.map(([follower, followee]) => ({
        followerId: userId[follower],
        followeeId: userId[followee],
        createdAt: minutesAgo(60 * 24 * 20),
      })),
      opts
    );

    // --- Postok ---
    const postId = {};
    for (const p of testData.posts) {
      const imageUrl = p.image ? await copySeedImage(p.image) : null;
      const createdAt = minutesAgo(p.minutesAgo);
      const post = await models.Post.create(
        { authorId: userId[p.author], type: p.type, text: p.text, imageUrl, createdAt, updatedAt: createdAt },
        { ...opts, silent: true }
      );
      postId[p.key] = post.id;
    }

    // --- Kommentek ---
    await models.Comment.bulkCreate(
      testData.comments.map(([author, key, text, m]) => ({
        postId: postId[key],
        authorId: userId[author],
        text,
        createdAt: minutesAgo(m),
      })),
      opts
    );

    // --- Repostok ---
    await models.Repost.bulkCreate(
      testData.reposts.map(([user, key, m]) => ({
        postId: postId[key],
        userId: userId[user],
        createdAt: minutesAgo(m),
      })),
      opts
    );
  });

  return sequelize;
}

module.exports = { seed };

if (require.main === module) {
  console.log('Seed futtatása…');
  seed()
    .then(async (sequelize) => {
      console.log(`Kész. Teszt userek jelszava: ${testData.PASSWORD}`);
      console.log(`Belépés pl.: ${testData.users[0].email}`);
      await sequelize.close();
    })
    .catch((err) => {
      console.error('Sikertelen seed:', err.message);
      if (err.errors) err.errors.forEach((e) => console.error(' -', e.message));
      process.exit(1);
    });
}
