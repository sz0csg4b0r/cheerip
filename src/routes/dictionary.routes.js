'use strict';

const { Router } = require('express');
const { authOptional } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const v = require('../validators/user.validator');
const controller = require('../controllers/dictionary.controller');

const router = Router();

// GET /api/dictionaries/:type?q=   (cities, schools, companies, interests)
router.get('/:type', authOptional, validate(v.dictionary), controller.list);

module.exports = router;
