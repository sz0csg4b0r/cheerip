'use strict';

const { Router } = require('express');
const { authRequired } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { idParam } = require('../validators/common');
const controller = require('../controllers/comment.controller');

const router = Router();

// DELETE /api/comments/:id – komment szerzője vagy a post tulajdonosa
router.delete('/:id', authRequired, validate({ params: idParam }), controller.remove);

module.exports = router;
