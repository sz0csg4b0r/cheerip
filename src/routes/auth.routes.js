'use strict';

const { Router } = require('express');
const validate = require('../middlewares/validate');
const v = require('../validators/auth.validator');
const controller = require('../controllers/auth.controller');

// Kiegészítés a tervhez: regisztráció és belépés (JWT-t ad vissza).
const router = Router();

router.post('/register', validate(v.register), controller.register);
router.post('/login', validate(v.login), controller.login);

module.exports = router;
