'use strict';

const { Router } = require('express');

const router = Router();

router.use('/auth', require('./auth.routes'));
router.use('/feed', require('./feed.routes'));
router.use('/me', require('./me.routes'));
router.use('/posts', require('./post.routes'));
router.use('/comments', require('./comment.routes'));
router.use('/users', require('./user.routes'));
router.use('/dictionaries', require('./dictionary.routes'));

router.get('/health', (req, res) => res.json({ status: 'ok' }));

module.exports = router;
