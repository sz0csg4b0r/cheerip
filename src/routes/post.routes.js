'use strict';

const { Router } = require('express');
const { authRequired, authOptional } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { uploadImage } = require('../middlewares/upload');
const v = require('../validators/post.validator');
const postController = require('../controllers/post.controller');
const commentController = require('../controllers/comment.controller');
const repostController = require('../controllers/repost.controller');

const router = Router();

// Postok
router.post('/', authRequired, uploadImage, validate(v.createPost), postController.create);
router.get('/:id', authOptional, validate(v.postId), postController.getById);
router.put('/:id', authRequired, uploadImage, validate(v.updatePost), postController.update);
router.delete('/:id', authRequired, validate(v.postId), postController.remove);

// Kommentek egy postnál
router.get('/:id/comments', authOptional, validate(v.commentList), commentController.list);
router.post('/:id/comments', authRequired, validate(v.createComment), commentController.create);

// Repost
router.post('/:id/repost', authRequired, validate(v.postId), repostController.create);
router.delete('/:id/repost', authRequired, validate(v.postId), repostController.remove);

module.exports = router;
