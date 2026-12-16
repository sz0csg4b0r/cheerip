'use strict';

const { Router } = require('express');
const { authOptional } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const v = require('../validators/post.validator');
const controller = require('../controllers/feed.controller');

const router = Router();

// GET /api/feed?cursor=&limit=
router.get('/', authOptional, validate(v.listQuery), controller.getFeed);

module.exports = router;
