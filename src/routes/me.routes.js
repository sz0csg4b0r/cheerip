'use strict';

const { Router } = require('express');
const { authRequired } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const postValidator = require('../validators/post.validator');
const userValidator = require('../validators/user.validator');
const feedController = require('../controllers/feed.controller');
const authController = require('../controllers/auth.controller');
const userController = require('../controllers/user.controller');

const router = Router();
router.use(authRequired);

// GET /api/me/posts?cursor=&limit=
router.get('/posts', validate(postValidator.listQuery), feedController.getMyPosts);

// Kiegészítések: bejelentkezett user adatai és profil szerkesztése
router.get('/', authController.me);
router.put('/', validate(userValidator.updateMe), userController.updateMe);

module.exports = router;
