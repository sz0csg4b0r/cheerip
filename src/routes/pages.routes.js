'use strict';

const { Router } = require('express');

/**
 * EJS oldalak. Az oldalak csak a vázat renderelik; az adatokat a böngésző
 * a /api végpontokról tölti be a localStorage-ban tárolt JWT-vel.
 */
const router = Router();

const page = (view, title, extra = () => ({})) => (req, res) =>
  res.render(`pages/${view}`, { title, page: view, ...extra(req) });

router.get('/', page('feed', 'Főoldal'));
router.get('/login', page('login', 'Belépés'));
router.get('/register', page('register', 'Regisztráció'));
router.get('/me', page('me', 'Saját postjaim'));
router.get('/settings', page('settings', 'Profil szerkesztése'));
router.get('/search', page('search', 'Ismerőskeresés'));
router.get('/posts/:id', page('post', 'Post', (req) => ({ postId: Number(req.params.id) || 0 })));
router.get('/u/:username', page('profile', 'Adatlap', (req) => ({ username: req.params.username })));

module.exports = router;
