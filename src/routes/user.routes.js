'use strict';

const { Router } = require('express');
const { authRequired, authOptional } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const v = require('../validators/user.validator');
const userController = require('../controllers/user.controller');
const feedController = require('../controllers/feed.controller');

const router = Router();

// A /search a /:username elé kell, különben "search" felhasználónévként értelmeződne.
router.get('/search', authRequired, validate(v.search), userController.search);

router.post('/:id/follow', authRequired, validate(v.follow), userController.follow);
router.delete('/:id/follow', authRequired, validate(v.follow), userController.unfollow);

router.get('/:username', authOptional, validate(v.profile), userController.getProfile);
router.get('/:username/posts', authRequired, validate(v.userPosts), feedController.getUserPosts);

module.exports = router;
